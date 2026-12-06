## What this file is for
Lines: 1-24
This module validates the emit config block of the program/eval effect. It is a small file in the effect folder of the compiler's expression validation phase, and it exposes validate_program_eval to the rest of the crate with pub(crate) visibility.

The function takes the call as a slice of SExpression, a path for error locations and an optional slice of DeclaredEmit, the events the surrounding trait declares. It returns a ValidationResult, the crate's collector of errors, imported from two levels up with super::super.

## The loop
Lines: 7-24
validate_program_eval starts with an empty result and walks the call items after the head, using iter and skip(1). A let-else pattern keeps only the items that are SExpression::Object, continuing past everything else. Another let-else calls extract_emit_object_ref, defined in the parent module, on the object's fields and skips the object if it has no emit block.

After the extraction nothing is done with emit_obj, and the declared_emits and path parameters are unused, so the function currently never adds an error. It returns the empty result. The shape shows where the checks on success and failure event names would go.

```mermaid
flowchart LR
A[validate_program_eval] --> B[Object argument]
B --> C[extract_emit_object_ref]
C --> D[ValidationResult]
```

## The test
Lines: 26-51
The cfg(test) module builds a call from JSON with from_json_str and a helper that maps the result's errors to their ErrorCode values through an iterator and clone. The single test, a control case with both success and failure events, asserts that no codes are returned, using assert_eq with a typed empty vector.

```mermaid
sequenceDiagram
participant T as Test
participant V as validate_program_eval
T->>V: call with emit block
V->>T: empty result
```

## How the crate uses it
Lines: 51-51
The parent effect module, defined elsewhere, is expected to dispatch program/eval calls here. The helper extract_emit_object_ref and DeclaredEmit also live there.
