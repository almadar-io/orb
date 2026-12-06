## What this file is for
Lines: 1-39
This module is meant to validate the emit block of the os family of effects, the group the doc comment calls os_host_effects. It lives in the effect folder of the compiler's expression validation phase and exposes one crate-visible function, validate_os_effect.

It has two parts. declared_emit_keys reads the operator registry to find which emit keys an operator declares, and validate_os_effect is the entry point that should compare a call's emit object against those keys. In this version the comparison is not finished, so the module is mostly a skeleton.

```mermaid
flowchart LR
A[validate_os_effect] --> B[declared_emit_keys]
B --> C[get_operator]
A --> D[extract_emit_object_ref]
```

## The declared keys
Lines: 8-24
declared_emit_keys takes an operator name and returns a Vec of static string slices. It uses get_operator to fetch the operator, then Option's and_then to find the param named options among its params. If anything is missing it returns an empty vector through a let-else early return.

It then digs through a nested enum. The options type must match OperatorTypeRef::Tagged wrapping OperatorTypeRefKind::Object, and the same shape again for the field named emit. Each let-else with a pattern destructures the enum in place and borrows the inner fields map without copying. The result is the map's keys, turned into slices with String::as_str and collected. The static lifetime in the return type comes from the registry, which is defined elsewhere and hands out references that live for the whole program.

## The validator
Lines: 26-39
validate_os_effect receives the operator name, the call as a slice of SExpression, a path and an optional slice of DeclaredEmit. It starts with an empty ValidationResult and computes the declared keys.

It then checks whether the last element of the call is an SExpression::Object, using if let to match one variant, and calls extract_emit_object_ref on the options. The body of that inner if let is empty, and the keys and declared_emits values are not used afterwards, so no error is ever added. The function currently always returns an empty result.

## How the crate uses it
Lines: 39-39
The parent effect module, defined elsewhere, supplies extract_emit_object_ref and the DeclaredEmit type and is the expected caller of validate_os_effect. The unused parameters suggest the check is stubbed pending the declared emits of a trait.
