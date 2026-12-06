## What this file is for
Lines: 1-40
This file is the render-ui binding resolver. Given a prop value in a render-ui effect, a literal, a binding such as an entity or payload path, or an operator call, it works out a type in the vocabulary the pattern registry uses. Another module then compares that type with the prop's declared types and reports a mismatch. The header lists what the file owns, which is the lookup of where a binding's type comes from, operator return types and a small type lattice, and what it does not own, which is the validation rule itself.

The imports bring in get_canonical_operator from the sibling module, schema types from orbital_core_base and a HashMap.

## The BindingType enum and the context
Lines: 41-138
BindingType is an enum with variants String, Number, Boolean, Array, Object, Null, Datetime, TraitRef, Entity carrying a String, Unknown and Var. It derives Debug, Clone, PartialEq and Eq, so values can be compared with the equality operator. Unknown is described as the lattice top: when the resolver cannot tell, callers skip the check, because a false error is costly. registry_type matches on every variant and returns a static string in the registry's vocabulary. The match must name every variant, so adding a variant makes this function fail to compile until it is handled.

BindingContext is a struct with the lifetime a. It holds references to the trait definition, the entity map, an optional slice of the event payload fields and the sibling trait names. A struct that only borrows can be built cheaply for each trait.

resolve_binding_type is the public entry. It matches on SExpression: a string starting with an at sign goes to resolve_binding_path, other strings, numbers, booleans, objects and null map directly, and an array goes to resolve_array_value.

```mermaid
flowchart LR
A[SExpression] --> B[resolve_binding_type]
B --> C[resolve_binding_path]
B --> D[resolve_array_value]
B --> E[Literal types]
```

## Binding paths
Lines: 139-262
resolve_binding_path strips the at sign and splits once on the first dot with splitn, giving a scope and an optional rest. It matches on the scope: payload, entity, config, user or trait. A bare scope with no rest is an Object. A trait reference is a TraitRef when the name is a sibling, and Unknown otherwise.

resolve_array_element_type finds the element kind of an array binding when its declaration pins it. It uses let-else and tuple patterns to return Unknown at each missing piece. It reads a config knob's items or type tag, an entity array field's items or a payload field's tag. array_tag_element maps the tags for string, number, boolean and object arrays.

## Payload, entity and user fields
Lines: 263-408
resolve_payload_field looks only at the top segment of the path in the event payload and maps its type string. declared_source_type returns the declared type name for an entity or payload binding, which lets a later rule see the source type of a nullable sealed field. It uses the question mark operator on Options and trims the required and optional marks from a payload type.

resolve_entity_field finds the field on the trait's linked entity and calls descend_field_path with the remaining segments. descend_field_path is recursive. It walks object properties and relation targets, and falls back to the container type, an object, when it cannot go deeper. resolve_user_field resolves a user binding against the identity entity or a default shape from the user_identity module. It returns Unknown for a trait that was inlined from an import, because that trait reads user against its own contract.

```mermaid
flowchart LR
A[resolve_entity_field] --> B[descend_field_path]
C[resolve_user_field] --> B
B --> D[field_definition_to_binding]
```

## Mapping declared types to the lattice
Lines: 409-540
resolve_config_field looks up the config knob and calls config_field_to_binding. field_type_to_binding is a long match over the FieldType enum. It maps numeric widths and money to Number, the date family to Datetime, the semantic domains such as email and uuid to String, file, node, union and relation to Object, and a type variable to Var.

field_definition_to_binding handles a relation specially, recording the target entity name. config_field_to_binding maps the free form type string of a config knob, including a named array and a string literal union. field_type_str_to_binding does the same for payload type strings. A name that starts with a capital letter becomes an Entity. Match guards, such as a pattern with an if condition, are used for the prefix tests.

## Operator calls
Lines: 541-665
resolve_array_value treats an array whose first element names a canonical operator as a call, and any other array as a list. For an operator with return semantics it handles four cases: branch-union returns the shared type of two branches or Unknown, element-of returns Unknown, lambda-result returns Array and identity-of-arg returns the type of the first argument. Anything else goes to declared_return_to_binding.

declared_return_to_binding reads the declared return of the operator. A primitive maps directly. A type variable result is the type that the arguments declared with the same variable share, and a disagreement gives Unknown. static_return_to_binding maps the operator's return type name to the lattice.

## Tests
Lines: 666-1117
The tests build an empty TraitDefinition with a helper and check each kind of binding: literals, a payload field, an entity field, user fields against the default and a declared identity entity, a trait inlined from an import, a sibling trait reference, the default operator giving a Number, and the date family binding as Datetime. A last test confirms the registry vocabulary. A function marked allow dead_code keeps imports used.

How the crate uses it: the render-ui binding rule and the config type validator, which imports resolve_binding_type, BindingContext and BindingType, call into this file to find the type of a binding.
