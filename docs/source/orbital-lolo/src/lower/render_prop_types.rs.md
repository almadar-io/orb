## What this file is for
Lines: 1-19

This module is the L1 rung of the record-prop rule. Some render-ui patterns declare a prop that takes exactly one record, for example form-section initialData or detail-panel entity. Binding a collection, a scalar, or a row of the wrong entity to such a prop is a defect.

L1 only judges what this file can decide alone: a literal linked entity and a payload field that the transition's event declares. Bindings that depend on later steps, such as rebindable sentinels, are left to L2. The file imports types from orbital_core_base, where the shared type compatibility logic lives, and LowerError from the crate.

## The entry point
Lines: 20-43

check_trait_render_prop_types takes a TraitReference and a set of entity names, and returns Result with unit on success. TraitReference is an enum, and let-else is used to proceed only for the Inline variant; any other variant returns Ok at once. The same style skips traits with no events.

For each transition it finds the event with the matching key, using iterator find and and_then, and takes its payload schema as a slice. Transitions whose event has no payload are skipped with continue. The effects are an optional list; flatten on the iterator yields the effects that exist, and each is passed to walk_effect. The question mark propagates the first error.

```mermaid
flowchart LR
A[check_trait_render_prop_types] --> B[walk_effect]
B --> C[walk_pattern]
C --> D[record_prop]
C --> E[record_prop_binding_mismatch]
```

## Finding render-ui effects
Lines: 44-70

walk_effect recurses over an SExpression, which is an enum with array, object, string and other variants. For an array whose first item is the string render-ui, the third item is the pattern and goes to walk_pattern. The matches! macro with a guard tests the head. It then recurses into every item, so nested effects such as those inside conditionals are found. Objects recurse over their values.

## Checking each pattern
Lines: 71-149

walk_pattern accepts only an object. If it has a type string, it loops over each property and asks record_prop, defined in patterns_meta, whether that pattern declares the prop as a single record. It continues unless the value is a string starting with @payload. The first segment after that prefix is the payload field name.

It looks up the declared payload field, converts it to a bound shape with bound_shape_of_payload_field from core, and picks the trait's linked entity only if it is a known entity name. For entity-kind props the expected entity is that linked one. record_prop_binding_mismatch is then called with a closure that checks entity names. The closure captures entity_names by reference, a typical use of closures as predicates.

The result is an Option of RecordBindingMismatch, an enum with three variants: CollectionIntoRecord, ScalarIntoRecord and WrongEntity. A match turns each into an expected label and an actual description, and the function returns LowerError::RenderPropNotARecord with trait, pattern, prop and binding. Finally it recurses into array and object values so nested patterns are checked.

## How the crate uses it
Lines: 149-149

The lowering stage calls check_trait_render_prop_types for each trait it processes; that caller is defined elsewhere. The rule that does the real judging lives in orbital_core_base, so the L2 check can share it.
