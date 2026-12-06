## What this file is for
Lines: 1-18
This file defines FieldProjection, a small type for a field whose type is written as T or T.f in lolo. The comment says that such a field holds that type itself, and projectedFrom records where it came from, so a value can be drawn from the rows of T or from the field f. The mock seeder uses it to draw from seeded rows. The comment says the type mirrors a Rust type, in which field is absent for a named type.

FieldProjection is a type alias for an object with a required type string and an optional field string. FieldProjectionSchema is annotated z.ZodType of FieldProjection, so the compiler checks that the schema accepts exactly that shape. Both strings must be non-empty through min(1), and field is optional.

```mermaid
flowchart LR
A[FieldProjection] --> B[type]
A --> C[field optional]
D[FieldProjectionSchema] --> A
```

The barrel file index.ts re-exports both names. The field types defined in field.ts refer to the projection when a field carries one.
