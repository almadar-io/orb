## What this file is for
Lines: 1-61
This pass resolves ids across files. The lowerer in orbital-lolo gives every declaration an id and fills the id sibling next to each in-file reference. A dotted reference such as Alias.traits.X or Alias.entity is left with an empty id, because the single-file lowerer cannot see the imported file. This pass runs after that stamping, loads the imported schemas through the shared ExternalOrbitalLoader, and fills in the same id positions, reading ids from each import's IdentityLedger. It does not inline anything. The uses block and the reference strings stay as they were.

CrossFileIdError is a thiserror enum with one variant, wrapping LoaderError with the from attribute. The comment says it is reserved, because per-import failures are only logged. ResolvedImport is a private struct deriving Debug, Clone and Default. It holds a reverse index from a kind and a baked name to an id, and the id of the first orbital's entity. Its trait_id and page_id methods look up that index. build_reverse_index maps ledger entries to that shape with an iterator and collect, and collect can build a HashMap from tuples.

```mermaid
flowchart LR
A[Importer schema] --> B[load_imports]
B --> C[ResolvedImport]
C --> D[resolve_schema_with_imports]
D --> E[Ids filled]
```

## Parsing dotted references
Lines: 62-128
first_orbital_entity_id reads the id of the first orbital's inline entity, and returns None for the Reference and Extends variants. DottedRef is an enum with a lifetime parameter, since its variants hold borrowed string slices of the input and do not allocate. parse_dotted splits the text into at most three parts with splitn and matches the middle segment: entity with nothing after it, traits with a name, or pages with a name. Anything else is None, and the question mark returns early for missing parts.

resolve_ref_id parses the reference and looks the alias up in a map. settle is the core rule: it takes a mutable Option slot and the resolved id. An empty slot is filled, a stored id that differs from what the name resolves to is replaced and logged, and an unresolved name leaves the slot alone. It returns one when something changed. The comment states the principle that the name is the authoritative edge and the id only leverage.

## Resolving edges on an orbital
Lines: 129-269
trait_ref_id_of gets a trait's id for either variant of TraitReference. resolve_trait_ref_edges uses a let-else with a struct pattern to destructure a Reference and settles its ref_id and linked_entity_id, returning how many slots changed. resolve_field_relations recurses into array items and object properties of a field and settles each relation's entity_id.

resolve_orbital goes through every place that can carry such an id: an entity that extends another, relation fields of an inline entity, the traits, and the pages. For an inline page it resolves its traits. For an object page it settles the reference, the linked entity and the trait id list, resizing the list to match the traits. The bare string form EntityRef::Reference has no id sibling, so the comment says it is left untouched by design.

```mermaid
stateDiagram-v2
[*] --> Empty : no id
Empty --> Filled : name resolves
Filled --> Replaced : id differs
Filled --> Kept : same id
```

## Loading imports and chasing re-exports
Lines: 270-483
resolve_schema_with_imports is the testable core. For each orbital it builds an alias map from its own uses, since an alias can shadow across orbitals, and resolves the orbital when the map is not empty.

resolve_trait_in_import handles a trait that an import re-exports from another import. It memoizes answers in a cache keyed by a pair of strings, and uses a visiting set as a cycle guard, so a loop of re-exports returns None instead of recursing forever. The uncached body loads the import through a mutable loader borrow, logging a warning and returning None on failure. It looks in the ledger first, and then follows a nameless chain of dotted references through the next uses entry.

load_imports resolves each distinct from path once. A load failure or a missing ledger is only warned about and skipped, since during the transition not every leaf is stamped. It collects the re-export names first, so the borrow of the loaded schema ends before the loader is used again recursively. resolve_cross_file_id_edges is the public entry and returns the count of changed ids.

```mermaid
sequenceDiagram
Resolver->>Loader: load import
Loader-->>Resolver: schema and ledger
Resolver->>Resolver: build reverse index
Resolver->>Loader: chase re-export
Resolver-->>Resolver: settle id slots
```

## Tests and use
Lines: 484-1031
The tests build orbitals and schemas by hand, which explains the long field lists. They check that a stale stored id is re-resolved from its name, that an id that still matches is untouched, and that a name that no longer resolves keeps the stored id. Others check that a dotted trait reference resolves from the imported ledger without changing the reference string, that unresolvable and unknown-alias references stay empty, and that the reverse index is keyed by kind and baked name.

Two end-to-end tests write real orb files to a temporary directory. One resolves a re-export through two hops, ending at the id of an inline trait in the first file. The other has two files that re-export each other, and checks that the cycle guard ends the walk with no id.

The phases module re-exports resolve_cross_file_id_edges and CrossFileIdError. The loader module, which defines ExternalOrbitalLoader, is outside this file.
