## What this file is for
Lines: 1-43
This is the enrich phase. Its job is to add derived information and defaults to a schema after it has been validated. In this file the real work is small: it can mark a first state as initial, it bakes list shapes by calling into the evaluator, and it builds cross-reference tables.

EnrichmentConfig has three bool flags: add_id_field, add_timestamps and infer_initial_state. It derives Default, so every flag starts false, and an all constructor returns a config with every flag true. EnrichmentContext derives Debug and Default and holds three HashMaps from names to lists of names: which traits use an entity, which pages use an entity, and which pages use a trait. HashMap with Vec values models a one to many relation.

## The enrich_schema driver
Lines: 44-103
enrich_schema takes the schema by mutable reference and the config by shared reference. It loops over the orbitals calling enrich_orbital, then calls bake_list_shapes from the evaluator crate, and finally calls build_cross_references. The call to expect states its assumption in its message: an orbital serializes to JSON and back. expect turns an Err into a panic with that message.

enrich_orbital matches the entity with if let EntityRef::Inline(ref mut entity), so only inline entities are touched, and does the same for auxiliary entities, reached with iter_mut and flatten, which skips None values of an Option. Inline traits are opened with Arc::make_mut, the clone on write step for shared pointers. enrich_entity is an empty stub: its comment says adding fields would need the FieldDefinition structure.

enrich_trait implements infer_initial_state. If the flag is on, the machine has states, and none has is_initial equal to Some(true), then the first state is marked initial. The flag is an Option of bool, so comparing to Some(true) handles both None and false.

```mermaid
flowchart LR
A[enrich_schema] --> B[enrich_orbital]
B --> C[enrich_trait]
A --> D[bake_list_shapes]
A --> E[build_cross_references]
```

## Building cross references
Lines: 105-176
build_cross_references takes the schema by shared reference and the context by mutable reference, so it reads one and writes the other. For each orbital it matches each TraitReference. An Inline trait with a linked_entity is recorded under that entity name. A Reference variant destructures its fields with the pattern syntax and picks a name from reference or name using as_ref, or and cloned, falling back to an empty string with unwrap_or_default.

The entry call with or_default is the standard way to push into a map of vectors: it creates an empty Vec if the key is missing. Pages are processed only when inline. For each, the trait names are recorded in trait_used_by_pages, and each section whose props hold an entity string is recorded in entity_used_by_pages. The context is built but enrich_schema drops it at the end, so nothing in this file reads it afterward.

## Tests
Lines: 178-247
The tests build a schema from JSON with an xml/parse effect that names a type shape. The first test runs enrich_schema and expects a fourth element added to the call with the list paths of the Feed type, including a nested path, then runs it again to show the result is idempotent. The second shows a shape without list fields stays unchanged. This shows that the list baking is done by evaluator code defined elsewhere.

## How the rest of the crate uses it
Lines: 247-247
The compile pipeline calls enrich_schema with a config. The schema types and bake_list_shapes are defined in other crates.
