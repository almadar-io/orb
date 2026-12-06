## What this file is for
Lines: 1-31
This file is a compiler pass that runs before inlining. A factory emits canonical entity and trait names, and a later persistence step renames only the declarations. The reference tokens in bodies keep the old canonical names. Each node also carries a stamped id, kept in side maps, so a reader can find the renamed declaration by id instead of by name.

The runtime does this resolution in TypeScript, and this pass is its compiled-path twin. The header says it is additive and presence-based: a node with no side map, or one whose id already resolves to the token it holds, is left alone. A schema with no renames therefore passes through unchanged.

The imports pull in rewrite helpers from a sibling module and the schema types from orbital_core_base. The file also brings in Arc and HashSet from the standard library. Arc is a shared, reference-counted pointer, which matters later when a trait must be edited in place.

```mermaid
flowchart LR
A[Stamped ids] --> B[Id name maps]
B --> C[Rewrite tokens]
C --> D[Name based inliner]
```

## The entry point
Lines: 32-68
normalize_identity_tokens takes a mutable reference to an OrbitalSchema, so it edits the schema in place. For each orbital it builds three maps from id to current name: entities, traits and events. If all three are empty it skips the orbital with continue, which is the no-op path.

Otherwise it normalizes every trait reference the orbital owns. It then visits pages. The match on PageRef has three arms: Inline and Object pages expose an optional trait list through as_mut, and Reference pages have none. A match on an enum must cover every variant, and the compiler checks that. The helper normalize_trait_reference handles each trait reference.

```mermaid
sequenceDiagram
participant Entry as normalize_identity_tokens
participant Maps as collect functions
participant Trait as normalize_trait_reference
Entry->>Maps: build id maps
Maps->>Entry: three maps
Entry->>Trait: own traits
Entry->>Trait: page traits
```

## Building the id maps
Lines: 70-170
insert_unambiguous guards the maps. If an id is already mapped to a different name, the entry is removed with shift_remove and the id is added to a poisoned set, so it resolves to nothing from then on. The comment explains why: resolution has to be a function, and an arbitrary winner would rewrite other owners' tokens. Borrowing is visible here, since the function takes the map and the set by mutable reference and the id and name as borrowed strs.

collect_entity_id_names reads the primary entity and the auxiliary entities, but only those in the EntityRef::Inline form that carry an id. collect_trait_id_names covers inline traits and Reference-form traits that have a local id. For a Reference the current name is the name override, or else the last dot-separated segment of the reference string. The match uses a struct pattern with id: Some(id) to select only references that have an id, and a final arm ignores the rest. collect_event_id_names flattens the optional events list of each inline trait and maps each event id to its key.

```mermaid
flowchart LR
A[Entities] --> D[insert_unambiguous]
B[Traits] --> D
C[Events] --> D
D --> E[IndexMap]
D --> F[Poisoned set]
```

## Dispatching per trait reference
Lines: 172-248
normalize_trait_reference matches on TraitReference. For an Inline trait it calls Arc::make_mut, which gives a mutable reference and clones the data only if the Arc is shared (copy on write). It then rewrites entity and embed tokens in the body and the config references. For a Reference it rewrites the reference string by its ref_id and then the config.

normalize_config_ref_tokens handles config knobs. It uses let-else to return early when there is no config. For each field with a ref_id, a match on the field type string picks a map: entity gives the entity name, trait gives the name prefixed with @trait., and event gives the event key. If the current default differs, it is replaced with a string S-expression.

## Rewriting entity and trait embed tokens
Lines: 250-332
normalize_trait_entity_tokens first updates linked_entity through linked_entity_id. It then builds entity_subs from entity_ref_ids, collecting only tokens whose current name differs. If there are none it returns early. Otherwise it applies rewrite_identifiers, defined in the sibling rewrite module, to propositions, transition guards and effects, and tick guards and effects. It finishes with rewrite_payload_entity_refs. The iterators use iter_mut so each node is changed in place.

normalize_trait_embed_tokens does the same job for @trait.Name render tokens, driven by trait_embed_ids, and delegates the rewriting to rewrite_trait_embed_tokens.

```mermaid
flowchart LR
A[entity_ref_ids] --> B[entity_subs]
B --> C[rewrite_identifiers]
D[trait_embed_ids] --> E[trait_subs]
E --> F[rewrite_trait_embed_tokens]
```

## Embed rewriting helpers
Lines: 334-427
rewrite_trait_embed_tokens is pub(super), so only the parent inline module can see it. It rewrites effects in transitions through the state machine's edit method, which takes a closure, then tick effects, then config defaults. The doc comment says the uniquify rename in the inline module also uses it. rewrite_config_embed_tokens does the config part alone.

rewrite_trait_embed_in_sexpr is a recursive match over the SExpression enum. A String starting with @trait. is split at the first dot or open bracket, so a FooBar embed is not matched by a Foo substitution. Arrays and Objects recurse, and Null, Bool and Number do nothing. normalize_trait_ref rewrites a reference string by ref_id. It does nothing when the id is absent from the map, which is how imported references pass through.

## Tests and how the crate uses this file
Lines: 429-696
The test module builds schemas from JSON with the json! macro and from_json_value. The tests cover entity tokens rewritten by id, page refs rewritten by refId while an imported ref is untouched, and trait embeds rewritten by traitEmbedIds. They also cover config refs of entity, trait and event type, an ambiguous shared event id that resolves to nothing, and a schema without ids that comes through byte-identical.

Outside this file, the pass runs after ensure_stamped and before inlining and validation, as the doc comment says. Where it is called from is defined elsewhere. The two pub(super) helpers are used by the inline module's name-driven rename.
