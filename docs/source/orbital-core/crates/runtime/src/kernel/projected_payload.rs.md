## What this file is for
Lines: 1-11
This file fills event payload fields that are declared as a projection of another entity's field. A payload field typed T.f takes the value of field f from a row of T the caller already has, so a filter or lookup keyed by it matches real data. The doc comment names its JavaScript twin, applyProjectedPayload. The imports are the value and schema types from orbital_core_base, plus the std prelude for builds without std.

## projected_payload
Lines: 12-41
projected_payload takes a slice of PayloadField and a closure rows_for, and returns a ValueMap. The closure has the type impl Fn(&str) -> Option<&'a [Value]>, a function from an entity name to an optional slice of rows. The lifetime parameter a says the rows it returns live at least as long as the call needs them, and generics with impl Trait let the caller pass any closure.

For each field it uses let else three times to skip a field early: one with no projection, one whose projection names no source field, and one whose entity has no rows. Then it takes the first row, reads the path with get_path, clones the value or falls back to Null, and wraps it in an array when the field's type starts with a bracket, which marks an array field. The result is inserted under the field name. A field whose source type has no rows is left out entirely.

```mermaid
flowchart LR
A[PayloadField] --> B[projected_payload]
C[rows_for] --> B
B --> D[ValueMap]
```

## projected_through_mapping
Lines: 42-68
projected_through_mapping handles a listen whose mapping passes a source payload field straight into a target event field typed T.f. It first projects the target fields, then walks the mapping, a map from target field to expression. It only accepts expressions that are a plain string beginning with @payload. and that name a single field with no dot, using strip_prefix, which returns an Option. Computed mapping values are not pass-throughs, so they are skipped. When the projected value for that target exists, it is stored under the source field name, so the source payload gets values of the right shape.

## Tests and use
Lines: 69-85
The one test checks two things. A projection that only names a source type with no field does not read any rows, proven by a closure that panics if called. Once a field name is set, the first row's label is projected into the payload. as_mut on an Option gives a mutable reference for editing in place. Dispatch code elsewhere in the kernel calls these two functions to fill payloads.
