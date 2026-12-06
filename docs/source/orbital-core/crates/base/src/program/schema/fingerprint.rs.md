## What this file is for
Lines: 1-42

This file computes a fingerprint of a trait definition: a hash that changes when the trait's behavior changes and stays the same when only labels change. It sits in the schema module of orbital-core and is re-exported there.

trait_execution_fingerprint takes a reference to a TraitDefinition and returns a Result with a hex String or a serde_json error. It converts the definition to a serde_json::Value, then removes labeling fields, such as id, name, description and source information, from the top-level object. It calls sort_all_objects so key order cannot change the result, serializes to bytes, hashes the bytes with sha256 from the codec module, and encodes the hash as hex. The question mark operator passes along serialization errors. as_object_mut returns an Option of a mutable map, handled with if let.

capture_trait_source_declaration takes a mutable reference to a definition and, if no source declaration is set yet and the trait has an id, stores the id and the fingerprint in a SourceDeclarationMetadata. It clones the id out of the Option so the borrow ends before the definition is read again.

```mermaid
flowchart LR
A[TraitDefinition] --> B[to_value]
B --> C[remove labels]
C --> D[sort objects]
D --> E[sha256 hex]
```

## Tests and how the crate uses it
Lines: 44-117

The test helper definition builds a trait from a json macro literal. One test shows the fingerprint changes when transitions are reordered, when an effect body is edited and when a config default changes. The other shows it stays the same when the id, name or description changes, and when objects hold the same keys in a different order.

How the crate uses it: the schema module re-exports both functions. Other crates use the fingerprint to tell whether an imported trait still matches its source declaration.
