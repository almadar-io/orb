## What this file is for
Lines: 1-8
This small file validates the explicit cast form, written as an as call with a value and a type name. The module comment says the conversion relation is the shared sub function in type_compat from the core base crate, that a cast is legal wherever that relation returns any coercion including an explicit one, and that a declared type is a checked narrowing.

The imports show where the pieces live. The error types come from the validation module two levels up, the ExprReturnCtx type comes from a sibling set module, and the helper functions castable, is_unknowable and oir_type_kind come from the core base crate. The file sits in the effect folder of the expression validators.

## The check_cast function
Lines: 9-46
check_cast takes a borrowed slice of SExpression, a path and a reference to the type context with an anonymous lifetime. It returns a ValidationResult by value. Rust style here is a sequence of let-else statements, each of which returns the empty result early. The first returns unless the head is as and the length is three. The next reads the type name as a string and then asks signature::nominal_type for a target type, so an undeclared name is left to another check.

The value is resolved with resolve_sexpr_standalone and its type is inferred with infer_oir_expr_type, both of which return Result or Option, and the let-else patterns Ok and Some unwrap them. If the source type is unknowable or castable to the target, the function returns without an error. Otherwise it adds an OperatorArgTypeMismatch error whose message names the source kind and says a type converts only from a string, with a suggestion to cast a string field or literal.

```mermaid
flowchart LR
A[as call] --> B[nominal_type]
B --> C[infer_oir_expr_type]
C --> D[castable]
D -->|no| E[OperatorArgTypeMismatch]
```

## How the crate uses it
Lines: 9-46
check_cast is visible only inside the parent module, so the effect validator calls it for every expression it walks. It uses the shared type inference module instead of its own rules, so a cast follows the same type relation as every other check. The check is decidable and silent when anything is unknown.

```mermaid
sequenceDiagram
participant E as effect validator
participant C as check_cast
participant T as type_infer
E->>C: call and ctx
C->>T: infer type
T-->>C: source type
C-->>E: ValidationResult
```
