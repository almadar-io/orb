## What this file is for
Lines: 1-60
This is the trait half of the compiler's inline phase, and by far the largest file in it. When an orbital composes a trait from another behavior, the schema holds a TraitReference::Reference that names the source trait and carries call-site overrides: a new name, a rebound linked entity, config values, event renames, field renames, replacement listens and an emit scope. This module resolves each reference to a single inline trait definition with those overrides folded in, rejects name collisions, pulls in sibling traits that the resolved body mentions as @trait.Name strings, and prunes listeners whose source trait is not present.

The imports show how the work is split. The context module supplies parse_reference, InlineContext and ParsedReference. The rewrite module supplies the walkers that substitute names inside S-expression trees. InlineError is the shared error enum of the phase. Schema types such as TraitDefinition, ConfigField and SExpression come from another crate, orbital_core_base.

Two small private functions open the file. canonicalize_unbound_trait_override takes the declared type of a knob and a value, and uses a match with a guard to turn the string none into SExpression::Null when the knob is typed trait. It takes the value by ownership and returns it, so no clone is needed in the pass-through arm. wired_source_fits_knob decides whether a wired source type fits a knob type. It looks up a union alias in the declaring atom's types with a chain of and_then and filter calls on Option, then asks the shared type_compat helpers whether the source is a subtype.

## Applying call-site overrides: names, entities, events
Lines: 62-351
apply_overrides_to_trait is the central function. It mutates one TraitDefinition through a mutable reference and returns Result with InlineError. Its many parameters carry the override surface: linked_entity, an entity id map, config, name, an events map, a fields map, a flag defer_config_subst, a recorder vector for provenance, and declared types. The allow attribute for clippy's too many arguments warning is the honest admission that this is a wide interface. The comments number the steps.

Step one renames the trait. Step two builds entity_subs, an IndexMap from old entity name to new entity name. It starts with substitutions the consumer's own entity roster already knows, then adds stale token names recovered from the entity_ref_ids side map, then the direct linked_entity change. The linked_entity_id is rewritten in the same step so the name and id stay in lockstep. Steps three and 3b copy the events and fields maps while dropping no-ops, which are entries whose two sides are equal or empty.

Step 3b prime retags call-site payload captures. A closure over config clones each field and, using a set of locally declared payload fields from local_payload_fields_for_knob, calls retag_callsite_payload, so a capture is tagged only when the child does not declare that field itself. Step 3c builds effective_config as an SObject: declared defaults first, then call-site values passed through canonicalize_unbound_trait_override. Later inserts replace earlier ones, which is how precedence is expressed with a map.

Two folds follow. knob_retargets finds entity typed knobs whose chosen value differs from the default, using let else inside filter_map, and moves the entry_ref_ids key to the new entity. If events were renamed, emit names that are @config references are resolved and the rename is written both into effective_config and into the knob's declared default, because the declared default is the only carrier that survives a deferred import load.

```mermaid
flowchart LR
A[rename trait] --> B[entity_subs]
B --> C[event_subs]
C --> D[effective_config]
D --> E[knob retargets]
E --> F[event rename fold]
```

## Applying call-site overrides: walking and substituting
Lines: 352-699
Step four walks the state machine once with both maps. The state machine is edited through an edit closure, and each guard and effect is passed through rewrite_identifiers and rewrite_entity_field_paths. Ticks are handled in a second loop. Step 4b renames the requires and provides lists of the entity contract using the field map. Step five calls resolve_event_scope_renames and rewrite_trait_event_fields for event keys that live outside S-expressions, with the question mark operator forwarding any error. Step 5b rewrites entity names inside typed payload schemas.

Step six prepares config substitution. Values bound for literal array slots are wrapped with mark_config_literal_lists. Then the GAP-AG-VALUE-DRIFT fold copies each call-site ConfigField over the declared one: the default, provenance fields, label, description, synonyms and tier. Inside it a wired knob is type checked with wired_source_fits_knob, and a mismatch returns InlineError::ConfigWiringTypeMismatch. A knob still typed unknown yields UnstampedConfigKnob. Entries that are full declarations, rather than plain wiring, are inserted into the trait's config with get_or_insert_with, which creates the map only if it is missing.

After that, apply_payload_type_conditionals runs. When events were renamed, event typed knobs and struct members that hold event names are renamed too, except definer knobs, whose value creates an event rather than referring to one. Finally, unless the load is deferred, the provenance is recorded and the body is substituted. A trait typed knob used as a condition is coerced to a boolean first. A closure named secret excludes secret knobs, without_callsite_captures keeps captures unsubstituted, and rewrite_trait_config_bindings does the final substitution.

## Payload type conditionals
Lines: 701-911
apply_payload_type_conditionals clones the trait's config and defines a closure resolve_fields that, for each PayloadField with a type_when list, asks resolve_payload_type_when for a type and writes it into field_type. The closure takes a mutable slice, and it is used for both emits and state machine events through their edit methods. This is how a field declared with a conditional type takes the type the call site's knob value selects.

is_array_shaped_payload_type is a one line predicate. finalize_payload_type_conditionals clears every type_when using Option::take, and reports whether a field named value was narrowed from string to a scalar. The mutable closure sweep captures a local boolean that it sets; closures that capture mutably must be declared mut.

rewrite_narrowed_number_display_writes is a whole schema pass. It builds a map from entity name to fields, then for each inline trait calls finalize, and if the value was narrowed it finds the string typed fields of the linked entity and calls wrap_narrowed_display_set on each effect. That function matches a set effect that reads value or @payload.value into a string field and wraps the read in str/concat, recursing through arrays and objects. The comment explains the contract: str/concat is used because bare concat means array concat in the evaluator.

## Emit names and call-site structural overrides
Lines: 913-1095
set_entity_field is a small local twin of a private helper elsewhere; it strips the @entity. prefix with strip_prefix and filter, and returns Option of a borrowed str. The returned slice borrows from the input, which Rust checks with lifetime elision.

resolve_config_ref_emit_names rewrites every emit whose event is a @config knob reference to the resolved literal. It first collects triples in a block so the immutable borrow of emits ends before mutation. A knob resolved to an empty string means an unfulfilled optional slot, so both the emit and the matching event registry entry are removed with retain. It returns the knob names it resolved.

apply_post_subst_overrides_to_trait performs the structural overrides that replace whole fields rather than rewrite names. A new listens list fully replaces the old one. Before replacing, it computes delivered triggers with a closure, refuses with InlineError::ListenKeyDropped if a keyed listen would lose its per clause, and stores the removed listens in dropped_listens. Then emit scope is stamped on every emit, with scope_overridden set to record that the composition said it. stamp_call_site_triggers fills triggers_id from the id of the declared event of the same name.

## Forwarding config through embedders
Lines: 1097-1361
A pulled sibling trait may declare a config default that is just the string @config.knob, meaning take this value from whoever embeds me. forwarded_sibling_config builds the chain of embedder configs. It walks the parent_of map from the immediate parent outward, with a bound of the result length and a visited HashSet to stop any cycle. It then calls forwarded_sibling_config_from.

forwarded_sibling_config_from is the single owner of the walk. The long doc comment gives the rules: each rung in the chain is asked in turn for the knob; if a rung relays under another @config key the knob being chased switches to that key; a concrete value ends the walk. After the chain it tries orbital config, two upstream rungs for trait form references, and the app level schema config. Three wrappers share the same body. forwarded_sibling_config_from calls the tracked version, which adds an out set of keys supplied only by the app rung, which calls the keeping version, which adds a keep predicate passed as an optional dyn Fn reference. Passing a trait object by reference lets one function accept any closure without generics.

forwarded_sibling_config_keeping loops over the declared fields. A string default that begins with @config. is resolved through a ForwardRungs value. An array or object default is handled by substitute_nested_forwards, which also records token names in nested_forwarded_from, sorted so output is reproducible. The result is None when nothing changed, built with then_some on a non-empty check.

```mermaid
flowchart LR
A[declared knob] --> B[embedder chain]
B --> C[orbital config]
C --> D[upstream rungs]
D --> E[schema config]
```

## The forward rungs and nested substitution
Lines: 1363-1529
ForwardRungs is a struct with a lifetime parameter that holds borrowed references to every rung: the embedder chain slice, the orbital config, the two upstream configs, the schema config and the keep predicate. ForwardHit holds the found value, the target token and a flag saying only the outermost app rung supplied it.

The resolve method returns Option of ForwardHit. It rejects dotted and empty knobs. It loops over the embedder chain, switching current_key when a rung relays with another whole @config token. Then it defines two closures, is_still_forward and from, and falls through the remaining rungs with is_none_or, which treats a missing value and a self forward the same. A self forward means no information, so the next rung is asked. The schema only flag is true when every nearer rung came up empty.

forwarded_expression builds a ForwardRungs with no embedder chain and applies substitute_nested_forwards. That function is recursive over the SExpression enum. A String leaf resolves a knob unless the trait declares that knob itself, because then it is a live read. Arrays and objects are rebuilt with map and collect, with a changed flag so the function can return None when nothing was replaced. The match covers Null, Bool and Number explicitly, so adding a new variant would force an update here.

## Sibling trait references
Lines: 1531-1700
collect_sibling_trait_refs walks an S-expression and inserts into a HashSet every string of the exact form @trait.Name with no dot in the name. The comment says it is the single owner of this contract, also used by the lambda splice module and by the render authority check in validation. This is the same function splice.rs imports.

sibling_trait_refs_of returns a sorted vector of pairs: a sibling name and a flag saying whether it is an event receiver rather than a render sibling. It scans guards, effects, tick effects and config defaults for sibling references. It also looks at config values that are event addresses, using map_fields_event_values and split_event_address, then asks the context for the source entry and looks for traits in the same orbital that listen for those events from the source trait, matching on the ListenSource enum with Trait, Orbital, Any and None arms. Hash set iteration is random, so the final vector is sorted to keep pulls in a reproducible order, as the long comment explains.

## State kept while inlining a list of traits
Lines: 1702-1944
InlinedTraits is a type alias for a five item tuple: the resolved traits, the rename map, auxiliary entities that were pulled, names added by the auto pull loop, and pairs of owner and receiver names. SiblingPull is a second alias for a seven item tuple describing a pending pull. Aliases keep signatures readable but do not give the tuple field names.

inherit_embedder_dispatch copies the dispatch mode from the embedder when the child declares none, using find_map over the already resolved traits. Dispatch is a Copy type, so the match arm can return it by value.

inline_traits is the main entry. Its start sets up a lot of local state, each piece explained by a long comment: seen_names for collision detection, rename_map so pages can follow a renamed trait, event_renames_by_trait, sibling_pull_work as a worklist, host_routes built from every listen with a trait source using flat_map and filter_map, receiver_mounts, explicit_ref_instances, owner_subs and pulled_owner. It also builds an EmbedGraph from the untouched trait list, and alias_entity_renames from every explicit Alias.traits.X rebinding, so a sibling pull from the same alias can reuse an entity rename established by another pull.

## The loop over trait entries
Lines: 1946-2017
The main loop goes over the traits with enumerate and matches each TraitReference. For an Inline trait, insert on seen_names doubles as a collision check, because HashSet::insert returns false when the value was present; a duplicate gives InlineError::DuplicateTraitName with a path for the report.

If the load is deferred for an import, or there is no config, the trait is pushed as is, sharing the Arc by Arc::clone. Otherwise the trait is cloned out of the Arc, its own whole string forwards are resolved against the orbital and app config, and apply_inline_config_defaults folds config into its body. The comment explains why a deferred load must not fold: substituting the atom's own default would clobber the consumer's override later.

## Resolving a trait reference
Lines: 2018-2527
The Reference arm destructures many fields with a pattern. When there is a reference string, parse_reference gives a ParsedReference, and only the Trait variant is accepted. The trait is looked up first by ref_id and then by name. The code captures provenance, then clones the trait out of its Arc with Arc::unwrap_or_clone, which moves the value when this is the only owner and clones otherwise.

If reference collection is on, it records a ReferencePair with the declaration and call site. The consumer's declaration id is carried onto the resolved trait, with a comment on the orphan ledger bug that keeping the source id caused. The call site config can itself be a forward, so the embedder chain from the EmbedGraph is consulted before overrides are applied; a deferred load resolves only forwards that no importer could override.

Then apply_overrides_to_trait runs with every override, followed by the alias scoped entity renames, type_args, the call site dispatch, owner_subs bookkeeping, a pruned event rename map, apply_post_subst_overrides_to_trait, local type stamping, and the provenance. The collision check runs after the overrides so distinct name overrides never clash. The explicit_ref_instances map is updated, the sibling references are queued with sibling_trait_refs_of, and the trait is pushed. Other branches pass through a non inline result or a reference with no string, still tracking the name.

```mermaid
sequenceDiagram
participant L as inline_traits
participant C as InlineContext
participant O as apply_overrides
participant P as post overrides
L->>C: get_trait
C->>L: source trait
L->>O: call site overrides
L->>P: listens and scope
P->>L: resolved trait
```

## Auto pulling sibling traits
Lines: 2529-2832
After the main loop, a worklist processes sibling pulls. A sibling named by @trait.Name inside a resolved body is instantiated from the same source alias, with the same entity rebind, keeping its original name so the token still resolves. The state here is subtle, and the comments explain each map: pulled_as keyed by alias, name and owner, parent_of for forward chains, consumer_declared and its provenance, and a rewrite_parent closure that renames tokens in one parent only.

Each popped item goes through checks in order. An explicit reference instance of the same source trait and entity satisfies the pull, so nothing is added. A pull already made for this owner is reused. A name already seen either yields to a consumer trait of the same provenance, or is disambiguated by prefixing the owner name, or is left dangling for the validator. A visited set stops cycles. The sibling is looked up beside its parent with get_trait_beside, and let else skips it if it is not an inline trait.

Then overrides are applied with the forwarded config from forwarded_sibling_config, the rebind is dropped when the sibling is bound to a different entity of the atom, and a renamed copy gets a derived id so listens can tell it apart. Bound entities are carried into the orbital as auxiliary entities, the sibling's own references are pushed on the worklist, and bookkeeping maps are updated before the trait is pushed with dispatch inherited.

```mermaid
stateDiagram-v2
[*] --> Popped
Popped --> Satisfied : explicit instance
Popped --> Reused : already pulled
Popped --> Skipped : consumer owns name
Popped --> Renamed : name taken
Popped --> Pulled : free name
```

## Pruning and aligning listeners
Lines: 2834-2982
Phase 9.5 handles listeners. A source scoped listen whose source trait was not imported can never fire, so it is dropped rather than reported. The code first collects local_trait_names and the ids of local inline traits. Then, for each inline trait, Arc::make_mut gives mutable access, and the listen sources and events are renamed through the owner's own substitution map, then through the orbital wide rename map, then through call site event renames. The retain call then drops non local trait sources, keeping Orbital and Any sources. A last loop aligns each remaining trait_id with the surviving declaration, since after de duplication the name is the handle and the id must follow it.

The function returns the five part tuple that InlinedTraits names.

## Helpers for payload locality
Lines: 2984-3041
sexpr_references_config checks whether an expression contains the exact @config.knob token, with any over items for arrays and objects. local_payload_fields_for_knob computes which payload fields resolve in the child's own scope. For every transition that renders the knob it takes the declared payload fields of that transition's event and intersects the sets across arms, using intersection on HashSet. A field missing from any rendering arm can only be a capture from the composing host. The function returns an empty set when the child never renders the knob. This is what apply_overrides_to_trait uses at the retagging step.

## Tests for dispatch, payload locality and rebinding
Lines: 3043-3314
The first test module, entity_id_reader_tests, begins with small builders such as s and named_with, and tests inherit_embedder_dispatch: a child without a mode takes the client mode, one declaring optimistic keeps it, no mode stays server, and a grandchild inherits through the child. The module's trait_rendering_knob builder constructs a one state trait that renders a config knob under a chosen event with an optional payload field, spelling out every field of TraitDefinition.

The payload locality tests cover the intersection rule: a capture named like a loaded field stays a capture when an INIT arm also renders the knob, a field declared by every rendering arm is local, only the shared field is local, an arm without a payload schema makes every field a capture, a single arm is unchanged, and a leaf under INIT has no local payload.

## Tests for entity rebinding
Lines: 3316-3771
The rebind tests use trait_with_entity_token, which builds a trait reading an entity by a given token name in an at read and a fetch. One test renames the bound entity declaration while body tokens keep the old name, and shows that the entity_ref_ids side map still lets a rebind rewrite them and keeps the side map in step with the new name and id. A second shows the name path works without the side map. A third rebinds twice and checks that positional tokens land on the final name. Further tests cover secondary references: one joined by an id the consumer roster knows under a different name, one joined by name when the id differs, and a control where an unknown name keeps its old id.

## Tests for forwarded config
Lines: 3773-4076
This module tests forwarded_sibling_config_from and forwarded_sibling_config. Helpers build ConfigField values from JSON with from_json_value and config maps from slices of pairs. The tests show resolution through a three deep embedder chain, switching key through a relaying rung, skipping a self forward rung, termination on a cyclic parent_of map with nothing resolved, falling through the orbital rung and then the app rung with provenance recorded in forwarded_from, and nested tokens that resolve through the app rung and record nested_forwarded_from. Controls show an own knob is left alone and unresolved or dotted tokens stay as written.

## Tests for unbound knobs, entity knobs and wiring
Lines: 4078-4597
The next group is about knob typing. The first tests show that a plain wiring none override of a trait typed knob folds to Null, while the same text on a string knob stays a string. Entity knob tests show that a call site value for an entity typed knob replaces the default and its ref id, and that an overridden knob retargets the entity_ref_ids, with controls for no override and for an entity the consumer does not declare.

The wiring tests check that a wired source of another type is a ORB_T_CONFIG_SHAPE_MISMATCH error, that a union alias with number and string accepts them but rejects boolean, that a literal call site value takes the callee's declared type, and that a callee knob declaring no type is refused. A probe helper checks an unset optional knob folds as null while a required one does not. A final module tests resolve_config_ref_emit_names: a knob resolved to empty removes both the emit and the event entry, and a named knob renames both.

## Tests for call site listens, and how the crate uses this file
Lines: 4599-4740
The last module tests the post substitution overrides. A call site listen takes the id of the event it triggers, so a later id based rename reaches it. A listen on an undeclared event stays unstamped. A listen that restates the keyed per clause keeps it, one that routes a keyed trigger without it is refused with ORB_T_LISTEN_KEY_DROPPED, and a trigger the atom never keyed needs no per. Three more tests show that replacing listens records the dropped route with its source in dropped_listens, keeps the listened flag on the event, and records nothing when the route is restated.

For the wider crate, inline_traits is called by the orbital inliner for every orbital. apply_overrides_to_trait is also used by the orbital import splice. forwarded_sibling_config_from and its variants are called from the orbital import path as well. collect_sibling_trait_refs is shared with the lambda splice pass and the validation phase. rewrite_narrowed_number_display_writes and resolve_config_ref_emit_names are called by the schema level inline driver. All of those callers are defined elsewhere in the crate.
