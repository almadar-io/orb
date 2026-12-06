## What this file is for
Lines: 1-5
This file holds validation helpers for the fetch effect. It sits in the effect folder of the expression validators, and the parent module re-exports its two public helpers for the rest of the crate. It imports the shared error types and the schema types EntityDefinition, FieldType and SExpression.

## Checking the nearest option
Lines: 6-55
check_fetch_nearest checks the types of the vector and k members of a fetch nearest option. The vector must be a list of numbers and k must be a number. The function is visible only to the parent module, written pub(super), and takes a call as a slice of SExpression, a path and an ExprReturnCtx.

It uses a chain of let-else statements to return early unless the call is a fetch, the third element is an options object and the options carry a nearest object. A for loop goes over an array of pairs of member name and expected OirType. For each member it resolves the expression, infers its type and compares it using oir_type_satisfies from the core base crate. Each failing step uses continue instead of an error, so an expression whose type is not determined never rejects. The error message names the member and the two type kinds.

```mermaid
flowchart LR
A[fetch call] --> B[nearest object]
B --> C[vector and k]
C --> D[infer_oir_expr_type]
D --> E[OperatorArgTypeMismatch]
```

## Reading the include option
Lines: 57-107
parse_fetch_include_literals turns an include expression into the literal field names it names. It returns None if the expression is not an array, and the comment says the single reader of this shape is shared with the compiler's field usage collector, so validation and field counting read include the same way. It strips a literal list marker through a function in the inline phase, then filter_map keeps only strings.

resolve_fetch_include_field resolves an include literal to the field name it designates, either a relation field with that name or a relation field whose name with the Id suffix removed matches. It chains find, and_then and or_else, and the fallback uses find_map with the question mark operator inside a closure to bail out on a missing name. The bool then method builds an Option from a comparison.

## Test and use
Lines: 109-176
The test builds a schema from a format string with a document entity that has number and array fields, and a fetch with a nearest option. nearest_codes runs the whole validator without services and keeps the OperatorArgTypeMismatch codes. The test shows that a well formed nearest and a dynamic k are accepted, that a vector from a string field or a k from a string field are refused, and that an unguarded read of a vector field that may be absent is an optional list and is refused.

In the rest of the crate, the inline phase uses the two public helpers to count include references as field uses, and the validator for fetch include uses them to report an unknown relation.
