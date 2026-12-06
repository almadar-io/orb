## What this file is for
Lines: 1-58
This file does phase two of identity handling for a lowered program: it gives every authored node a stable id and resolves in-file name references to id edges. It works on an already lowered OrbitalSchema and sits in the program module of the base crate of orbital-core. The header comment names two invariants. Zero churn means that given a prior schema, each node's id is looked up by kind, baked name and parent id in the prior ledger and reused verbatim; a genuinely new node gets an id derived from the program name, never from entropy, so lowering the same source with no prior gives byte identical ids. Dual carry means names still carry every edge and the id sibling is filled only when the target resolves in the same file.

The imports bring in the identity helpers derive_id and derive_node_id, the IdKind enum, IdentityLedger, LedgerEntry and LedgerOwner, the schema types, and BTreeMap, HashMap, HashSet and Arc. The cfg attribute on the prelude import supports builds without the std feature. SCHEMA_VERSION is a private constant.

The public function stamp_schema_identity takes a mutable schema, an optional prior schema reference, and a set of synthetic trait names. It creates a Minter, stamps each orbital in turn, and then stores the minter's entries as the schema ledger. The mutable borrow of the schema and the shared borrow of the prior show ownership at work: the minter borrows only the prior ledger, so both can be alive together.

```mermaid
flowchart LR
A[stamp_schema_identity] --> B[Minter]
A --> C[stamp_orbital]
C --> D[IdentityLedger]
```

## Stamping on load
Lines: 60-131
ensure_stamped is the chokepoint for schemas without a ledger, such as hand written or legacy name only files. If a ledger exists it returns an empty vector and touches nothing. Otherwise it collects the declaration ids the author wrote, stamps with no prior, and zips the before and after lists with the iterator method zip and filter_map to report every authored id that the re-mint replaced. The match arm with a guard compares an optional id to the new one by reference.

ReplacedAuthoredId is a public struct with a path and an id, deriving Debug, Clone, PartialEq and Eq. declaration_ids walks orbitals, inline entities, auxiliary entities, traits with their events, and pages, and builds a path string with format such as orbitals[0].traits[0].id for each id. The iterator pattern iter().flatten() steps through an Option of Vec without a separate check.

## The Minter
Lines: 133-250
Minter is the id allocator, generic over a lifetime a because it holds a reference to the prior ledger. It keeps prior_by_key, a HashMap from a tuple of IdKind, baked name and optional parent id to a sorted list of ids; a derived counter for ordinals; a claimed set; and an entries BTreeMap that becomes the new ledger. The tuple works as a key because its parts are hashable.

new builds the prior index and sorts each list so reuse is deterministic. reuse filters out claimed ids, prefers the id the caller names, falls back to the first open one, marks it claimed and copies its ledger row, keeping rename history. record writes a fresh LedgerEntry owned by the workspace. mint increments a per key ordinal, derives an id with derive_node_id, tries reuse first, and otherwise loops until the derived id is not already claimed. derive is the parent rooted version for hoisted synthetic traits, using derive_id.

```mermaid
stateDiagram-v2
[*] --> Reused : prior id open
[*] --> Derived : new node
Derived --> Derived : id claimed, next ordinal
Reused --> [*]
Derived --> [*]
```

## Stamping one orbital
Lines: 252-381
OrbitalIds derives Default and is a per orbital index: entity name to id, trait name to id, trait id to an event map, and a best effort map of event name to any event id. stamp_orbital fills it in order. It mints the orbital id, entity ids for the primary and auxiliary entities, trait ids through mint_trait_ids, and per trait event ids for declared events and for emit only events, parented by the trait id.

Two scanning passes follow. The first serializes each inline trait body to JSON with serde_json::to_value and collects entity names and bare embed tokens, storing name to id maps on the trait. Arc::make_mut gives mutable access to the shared trait, cloning it only if other owners exist, which is copy on write. The comment explains the scan errs broad because a missing entry is the only hazard. The second pass stamps config reference ids on both inline and reference traits, then pages get ids and resolve_orbital_edges fills the edges.

## Collecting references
Lines: 383-536
embed_parents finds, for each hoisted synthetic trait, its unique embedding parent by scanning render effects and ticks for tokens that start with @trait. A synthetic with zero or several parents is left unmapped, so it mints normally. collect_trait_refs recurses over an SExpression, an enum with String, Array and Object variants, using strip_prefix to match the token and rejecting dotted alias paths.

stamp_config_ref_ids stamps the ref_id on config fields typed entity, event or trait. A match on the field type string resolves the default name against the right map; a definer knob, whose default creates an event name, must not be resolved because it could falsely bind to a sibling. collect_entity_ref_names and collect_embed_ref_names do the same kind of recursive walk over a serde_json Value, matching tokens, bare names and bracketed list types.

## Minting traits in dependency order
Lines: 538-637
mint_trait_ids keeps a list of pending trait indexes and loops as a fixpoint. A synthetic trait whose parent id is known derives its id from the parent; if the parent is not yet minted, the trait is deferred to the next round. If a round makes no progress, because of a cycle or a missing parent, the remainder is minted normally so no node is left without an id. This is a worklist algorithm with a progress flag.

After that, reference form declarations, such as a trait defined as an alias path, get declaration ids too. The local name is the explicit name or the last dot segment of the reference, computed with or_else and rsplit. A name already minted is skipped, so the first declaration wins. The let else pattern with a destructuring of the Reference variant keeps the loop flat.

## Resolving edges
Lines: 639-806
resolve_orbital_edges fills the id siblings. An Extends entity resolves its extends_id for a bare in-file name. Relation fields recurse through items and properties in resolve_field_relations. Trait references resolve a ref_id only when the reference has no dot, since dotted alias paths belong to other files. Pages are handled by variant: inline pages resolve their traits, object pages also get linked_entity_id and a trait_ref_ids mirror, and reference pages have nothing to do.

resolve_inline_trait_edges sets linked entity ids, event ids on emits, and for listens the event id, the trigger id and the source. It also stamps each declared event and each transition with its event id, the id keyed dispatch target. resolve_listen_source matches the ListenSource enum: Trait and Orbital variants resolve the trait id, Any does nothing, and the orbital id is left as a cross file concern.

## Tests, part one
Lines: 808-900
The test module builds small schemas from JSON. orbital creates one orbital with an entity and a trait A, program wraps orbitals into a schema through from_json_value, stamped runs stamp_schema_identity, and trait_ids collects trait ids. The first test stamps two orbitals that each hold a trait named A, and checks the ids are distinct and stay the same when restamped with the first result as prior, with the same ledger size. The second adds a second same named trait to a later stamp and checks a fresh id is minted while the first is kept.

The following tests check ensure_stamped: a ledger less schema reports the authored id t-1 it replaced, a schema with no authored ids reports nothing, and a schema that already has a ledger keeps its authored ids untouched.

## Tests, part two
Lines: 901-944
A control test shows a single trait restamps to its prior id. The helper emit_ids lists each emitted event with its event_id. A test makes a trait that only emits an event ONLY_EMITTED and checks the event gets an id recorded in the ledger and reused on restamp.

## How the crate uses it
Lines: 945-957
The last test confirms that an emit of an event that is also declared keeps the declared id instead of minting a second one. Elsewhere in the crate, the lowering step calls stamp_schema_identity with a prior schema, and loaders call ensure_stamped so that every later reader, such as inlining, resolving and code generation, sees id covered references. The Minter and the helpers stay private to this file.
