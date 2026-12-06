## What this file is for
Lines: 1-83
This file is the nominalization phase, gated by the nominalize option of the compiler. It walks every type position in a resolved OirModule and replaces each anonymous struct or union type with a TypeRef pointing at a name in the module's named_types table. That table is the one the resolver already fills for recursive aliases. Code generators for the shells can then write one declaration per entry and use just the bare name wherever the shape appears.

The long module comment lists three invariants. Fields are put in a canonical order, sorted by name, before a shape's identity is computed, so two shapes that differ only in field order become one entry. An existing name is never overwritten by a different shape. And the name is reserved before the walk recurses into children, so a self-referencing name resolves to a TypeRef instead of looping forever.

NominalizeStats is a small struct that derives Debug, Default, Clone, Copy, PartialEq and Eq. It counts registered entries, reuse of pre-existing entries, reuse by dedup, and skipped collisions. The private Ctx struct carries the state for one run: the named_types map taken out of the module, a map from canonical key to name, an in-progress HashSet and the list of new registrations.

## Canonical keys and the type walk
Lines: 84-122
canonical_key serializes a type to a JSON string with serde_json, and falls back to an empty string with unwrap_or_default. That string is the dedup identity, which works because the same shape always serializes to the same bytes once fields are sorted. sorted_fields takes a Vec by value and sorts it with sort_by, which is stable, so equal names keep their source order.

nominalize_type is a recursive match over the OirType enum. Arrays extend the hint with Item, maps extend it with Value, and optionals keep the hint. Struct and Union go to nominalize_shape, and every other variant is cloned unchanged through the other arm. A match must cover all enum variants, and the final arm covers the rest.

```mermaid
flowchart LR
A[nominalize_type] --> B[Array and Map]
A --> C[nominalize_shape]
A --> D[Other types]
B --> A
```

## Registering a shape
Lines: 123-207
ShapeKind is a small enum that tells nominalize_shape whether it is working on a struct, which may have an additional value type, or on a union. The function derives the name from the hint with split_to_pascal_case, a helper from the base crate's str_utils module.

It first inserts the name into in_progress. HashSet::insert returns false when the name was already there, and that is the re-entrant case that returns a TypeRef. Next it clones each field and nominalizes the field type with a hint extended by the field name, then does the same for an additional map value type. It removes the name from in_progress and builds the shape.

Then it decides. If the key is already known, the earlier name is reused and either reused_existing or reused_dedup is counted, depending on whether the name was pre-existing. If the name is claimed by a different shape, the shape stays anonymous and skipped_collisions is counted. Otherwise the shape is registered and a TypeRef is returned. The canonicalize function makes a sorted clone of a pre-existing entry, used only to compare keys.

```mermaid
stateDiagram-v2
[*] --> Reserved : insert name
Reserved --> Deduped : key known
Reserved --> Skipped : name taken
Reserved --> Registered : new shape
```

## Running over a module
Lines: 208-280
nominalize_entity_fields takes the entity's fields out with std::mem::take, which leaves an empty Vec behind and avoids a borrow conflict, then rebuilds them with an iterator map. Each hint is the entity name followed by the field name.

nominalize_module is the public entry. It takes the existing named_types out of the module, seeds key_to_name with their canonical keys and builds the Ctx. It then visits entities, and for every trait it visits data entities, the declared config schema knobs, the payload schema of each event and the payload fields of each emit. Hints combine the owner, the event key and the field name. At the end the named types are put back and the new registrations are appended with extend, and the stats are returned.

The compiler's phase driver calls nominalize_module when the nominalize option is on. The shell code generators, defined elsewhere, read named_types to write one declaration for each entry.
