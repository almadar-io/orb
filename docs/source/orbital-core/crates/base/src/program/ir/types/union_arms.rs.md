## What this file is for
Lines: 1-38

This file detects a naming clash in unions. A native model names each union arm with the Pascal case form of the arm's name, as Rust and Kotlin variants and Swift cases do. Two arms whose names give the same identifier cannot both be generated, and for an entity field the arms are keyed by name, so one of them would be lost. The checks here find such a clash so it can be reported early.

UnionArmCollision is a struct with the first arm, the second arm and the shared identifier. It derives Debug, Clone, PartialEq and Eq, and implements Display from core::fmt, so the file works without the standard library. The message explains that a union holds one arm of each kind and suggests naming the others as aliases.

union_arm_collision takes any iterator of string slices, with a lifetime a on the items, and returns an Option. It keeps a Vec of seen arm and identifier pairs, converts each arm with split_to_pascal_case, and uses find over the seen list. When it finds a match it returns the first colliding pair in declared order.

```mermaid
flowchart LR
A[union_arm_collision] --> B[split_to_pascal_case]
C[payload_union_arm_collision] --> A
D[field_union_arm_collision] --> A
A --> E[UnionArmCollision]
```

## Walking payload and entity fields
Lines: 40-69

payload_union_arm_collision looks at a payload field. If the field is a union it checks the arm names from its properties. Otherwise it walks the properties, items and additional properties by chaining three iterators, and uses find_map with a recursive call to find the first colliding union anywhere in the shape. The unwrap_or_default call turns a missing property list into an empty slice.

field_union_arm_collision does the same for an entity field, but a union's arm names live in the values list, which keeps every arm even though the properties map keys them by name and so loses duplicates. It chains the properties map's values, the items and the additional properties.

## Tests and how the crate uses it
Lines: 71-131

The tests module has two helpers that build a PayloadField or FieldDefinition from JSON. The tests cover two arms named array, names that differ in case or separator but give one identifier, distinct arms passing, a clash nested in a list, and an entity union whose clash is visible only through its values. Several are labelled control, a way of checking that the passing case still passes.

How the crate uses it: the types module re-exports the three functions, and the validator and shells use them to refuse a program that a native model could not generate.
