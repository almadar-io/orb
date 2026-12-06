## What this file is for
Lines: 1-75
This is the root of the render-ui validation module. Its header says it validates render-ui effects, slots, patterns and props, and that it was ported from a TypeScript validator. The module declares a private binding submodule and a crate visible node_fields submodule. It re-exports the sync module and the error types with pub use crate, so child modules can reach them through super.

The two small public helpers come first. is_render_ui_effect checks that an SExpression is a non empty array whose first element is the string render-ui, using a match guard. extract_slot returns the slot name as an Option of String when the array has at least two items and the second is a string. into_inner turns the wrapped string into an owned String.

validate_all_render_ui is the public entry. It loops over the inline traits of the schema, calls validate_trait_render_ui with the entity definitions and any extra patterns held in the context, and merges each result. It then runs three more passes: the binding checks from the binding module, row action routes and collection fields.

```mermaid
flowchart LR
A[validate_all_render_ui] --> B[validate_trait_render_ui]
A --> C[bindings]
A --> D[validate_row_action_routes]
A --> E[validate_collection_fields]
```

## Row action routes
Lines: 76-173
ROW_ACTION_PATTERNS is a constant array of two names, data-grid and data-list. inspect_action_routes walks an expression and, for every navigatesTo key, calls parse_row_route. A failure becomes a RenderUIInvalidRowRoute error that explains the allowed forms: a literal path or a quoted single row lambda. The walk keeps a path string built with format so errors point at the right place.

A type alias ConfigFields names the long IndexMap type. inspect_row_action_patterns finds pattern objects whose type is one of the row patterns and checks their itemActions. If itemActions is a reference to a config knob, it checks the knob's default instead, using the trait path, so the error is reported once at its source. The tuple match on an Option and an Option is a compact way to test two conditions together.

validate_row_action_routes applies this to each config default and each render-ui effect of each transition, then merges the result. let-else with continue skips a transition with no effects.

## Collection fields
Lines: 174-237
collection_fields_missing finds a pattern bound to entity rows that takes a fields or columns prop yet declares neither. It reads the pattern name, looks it up in the embedded registry, and the question mark operator returns None at each missing step. A binding counts as bound when the entity value is a string starting with an at sign, or anything that is not a string. A renderItem prop replaces fields. The final then builds the pattern name only when all conditions hold.

inspect_collection_patterns adds a RenderUICollectionFieldsMissing error with a suggestion, then recurses through keys and array items. validate_collection_fields applies it to every render-ui effect in every transition.

## Trait level validation
Lines: 238-322
validate_trait_render_ui loops over transitions and effects. It builds an effect path string, validates each render-ui effect and records the slot in a HashMap from transition index to a set of slots. The entry call with or_default creates the set when needed.

It then counts slots for each transition. The star operator on entry gives mutable access to the count. A count above one produces an EffectSlotConflict error. Because slots is a set, a duplicate slot name can never reach a count above one, so this check as written cannot fire.

validate_render_ui_effect is a stub. It matches on the array form and does nothing in either branch, then returns an empty result. Its parameters are unused. This is where a longer validator used to live.

```mermaid
sequenceDiagram
participant Trait
participant Effect
participant Slots
Trait->>Effect: validate_render_ui_effect
Effect->>Trait: ValidationResult
Trait->>Slots: record slot per transition
```

## Tests
Lines: 323-991
The tests module has helpers sx, obj, s and array_map that build expressions from JSON or by hand. The first tests cover row routes: a literal path and a quoted lambda pass, templates with braces and malformed lambdas are rejected with the expected path, patterns other than data grids are ignored, and a knob default is reported once and at the knob.

Other tests check collection fields: a data-list with an entity and no fields is reported, renderItem replaces fields, a media-gallery is not flagged, and declared fields pass. A group of tests accepts a conditional children entry, an array/map children entry and a renderItem lambda on collection patterns. Because validate_render_ui_effect is a stub, those tests pass trivially. The last test builds two EntityDefinition values by hand to check a nested field path, which also passes with the stub.

How the crate uses this file: the validation phase calls validate_all_render_ui, and callers use is_render_ui_effect and extract_slot. The binding and node_fields modules, ExtraPatterns and the context are defined elsewhere.
