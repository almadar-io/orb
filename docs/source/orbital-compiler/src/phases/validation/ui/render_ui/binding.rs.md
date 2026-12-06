## What this file is for
Lines: 1-130
This is the keystone binding check of render-ui validation. It runs after the literal only pattern check. It walks every trait's render-ui props, resolves each binding against the registry's declared prop types, and also checks that event payloads fit. The imports are wide: the classifier from node_fields, the registry lookups from sync::patterns, the resolver from render_ui_binding, and type compatibility helpers from the base crate.

validate_all_render_ui_bindings is the entry, visible to its parent only through pub(super). It clones the entity definitions so the borrow of ctx does not conflict with adding errors later. This is a deliberate trade of a copy for a simpler borrow. It collects errors into a local Vec and adds them to ctx at the end.

For each orbital it collects the sibling trait names, and for each inline trait it builds a map from event key to payload schema with collect_trait_event_payloads. For each transition it looks up the payload of the event that fires it and builds a BindingContext. Then for each effect it runs two checks, the render-ui check and the node set check.

```mermaid
flowchart LR
A[validate_all_render_ui_bindings] --> B[collect_trait_event_payloads]
A --> C[check_render_ui_bindings_in_effect]
A --> D[check_node_set_effects]
```

## Walking effects and pattern props
Lines: 131-297
check_render_ui_bindings_in_effect descends through arrays and objects and, on a render-ui call, hands the pattern to walk_pattern_props. walk_pattern_props is the heart of the file. For every prop except type it first recurses into nested values, then checks sealed properties and the event payload of an event name. It then asks the registry for the declared types of the prop. It skips literals already checked elsewhere, handles props that take objects and functions, and accepts a literal array for an array prop, because field names can collide with operator names.

It then resolves the binding with resolve_binding_type. Unknown and trait results are skipped, so the rule never produces a false positive when it cannot tell. Otherwise the resolved type must be accepted by one of the expected types through prop_type_accepts, and a mismatch becomes a RenderUIBindingTypeMismatch error with a suggestion.

## Array elements and records
Lines: 298-449
check_array_element_kind compares the element kind of a bound array with the items declared on the prop. It uses a chain of Option combinators with a let-else for a clean early return, and a constant array KNOWN of four names.

check_record_prop_binding handles a prop that takes one record. It reads a payload field directly, because its entity lives in its own slot, or otherwise converts the resolved binding into a BoundShape. It then calls record_prop_binding_mismatch, shared with the lolo layer, and matches on the RecordBindingMismatch enum to build a message and suggestion for a collection into a record, a scalar into a record or a row of the wrong entity.

## Event payload checks
Lines: 450-687
check_event_binding_payload applies when a prop is an event reference or a callback and its value is a literal event name. It finds the payload the trait declares for that event, from emits first and then from the state machine events. For an event reference it first checks that required payload fields are carried by the control. Then it compares each required field of the registry's emit payload schema with the trait's field. A missing field, or an incompatible type, gives RenderUIEventBindingPayloadMismatch. A type_when condition on the registry field can excuse a mismatch when the component and the trait agree on the same resolved type.

For a callback prop it compares callbackArgs with the declared payload by name, and for an object argument it calls check_callback_arg_schema. Match arms with the Option from a find call separate the missing and present cases.

```mermaid
sequenceDiagram
participant Walk
participant Check
participant Registry
Walk->>Check: event name prop
Check->>Registry: emit payload or callback args
Registry->>Check: schema
Check->>Walk: errors
```

## Compatibility rules
Lines: 688-801
control_carried_fields returns the payload fields a control carries: the members of the emit payload schema and the keys of an object literal in a paired payload prop. It returns None when nothing is declared, so there is no fact to judge by. It uses a HashSet of string slices with the lifetime a tying them to the pattern and node.

declared_payload_type_check gives the expected type for an event kind member or one paired to a sibling. primitive_event_compat is a lenient compatibility test. Equal types match, a union matches anything, arrays match arrays, the entity sentinel matches its resolved forms, SExpr matches sexpr, and the match at the end handles any, json and object, the date family, entity and relation, and capitalised type names.

## Sealed properties and type acceptance
Lines: 802-884
record_literals returns the record literals a value can be, directly or through the branches of an if. check_sealed_properties applies to nested properties whose registry type is a sealed type, such as a GPU buffer handle. The kernel mints sealed values, so only a binding of that kind fits and a literal is a forgery. prop_type_accepts lists the accepted pairs, such as node accepting anything and dates accepting strings. recurse_into_value walks nested objects and arrays.

## Node typed entity fields
Lines: 885-1071
is_node_field says whether an entity field holds renderable content, directly or through a chain of items. node_leaf_values peels the container levels the field declares off a value, driven by the declared type and not by the value's shape, because a map key object and a pattern object look alike. It sorts map keys so error order is stable.

check_node_set_effects and walk_for_node_sets look for set effects on an entity field of node type, at any depth through let, do and if. They carry the innermost let bindings in a vector so one level of indirection resolves to its literal. When a checkable literal is found, each leaf goes through walk_pattern_props. The env vector is truncated back after a let, which restores the scope.

## Callback argument shapes
Lines: 1072-1218
derive_typed_payload_decl renders a registry callback argument as a payload type declaration for a fix hint. check_callback_arg_schema compares a structured argument with the declared payload field. A declared field with no shape is refused, a missing required nested field is reported, and a nested type that does not fit is reported, with a union matching on any of its types so the result does not depend on member order.

## Tests
Lines: 1219-1800
The test modules cover control payloads, where a button that never carries a required field is refused. They cover arrays bound into record props, sealed GPU buffer properties, drawable layer items, event kind members, and entity rows of the wrong entity. They also cover array element kinds for struct knobs, and the compatibility functions for dates and the SExpr type.

How the crate uses it: the parent render_ui module imports validate_all_render_ui_bindings and runs it from validate_all_render_ui. check_node_set_effects is visible to the parent module. The registry, the resolver and the error codes are defined elsewhere.
