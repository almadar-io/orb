## What this file is for
Lines: 1-34

This file holds the Display implementation for SExpression and the conversions into it. It is a child module of sexpr and starts with a glob import of the parent, which brings in the type and the fmt module.

The Display impl matches on the variant. Null, booleans and numbers print as is. A string prints in double quotes. An array prints in square brackets with items joined by a comma and a space, using enumerate to skip the separator before the first item, and the question mark operator to pass along a write failure. An object prints in braces with key and value pairs. Two literal braces are written as doubled braces inside the format string, because a single brace is a placeholder.

```mermaid
flowchart LR
A[SExpression] --> B[Display]
C[bool i32 i64 f64] --> A
D[str String Vec] --> A
```

## From conversions
Lines: 36-76

A series of From impls turns plain Rust values into an SExpression: bool, i32, i64 and f64 become Bool or Number, with integers cast to f64, and &str and String become a shared string through a constructor. The last impl is generic: it covers Vec of T for any T that implements Into of SExpression, mapping each item through Into::into and collecting into an array. That generic impl is how a nested list of plain values converts in one call.

Implementing From also gives the matching Into for free, so callers can write value.into().

How the crate uses it: tests and builders in the crate write expressions as plain Rust values, and the Display impl is the compact text used in messages and debugging. It differs from the .lolo form printed by format_sexpr in the sibling schema module.
