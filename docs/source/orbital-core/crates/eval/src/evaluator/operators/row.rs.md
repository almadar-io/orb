## What this file is for
Lines: 1-12
This file is one operator, row/matches, which answers whether a row satisfies a typed row predicate. The header says the decision belongs to the kernel's one predicate evaluator, RowPredicate::matches, the evaluator that every store and the output of compile_predicate run through. So the operator does not evaluate anything itself, it only adapts values to that one evaluator. It sits in the operators module of the eval crate.

The imports show where the types come from. value_to_json converts a Value into a serde JSON value, and RowPredicate comes from the row_set module of orbital_core_base. A cfg gated import brings in the std prelude when the std feature is off.

## The operator
Lines: 13-32
RowMatchesOp is a unit struct implementing StrictOperator. It requires exactly two arguments. If either the predicate or the row is Null, it returns Null, so an absent operand gives an absent result rather than false. If the row is not an object it returns a TypeMismatch error naming Row. The check uses the matches macro on a reference.

The predicate arrives as a Value, but the kernel's evaluator wants a RowPredicate. The operator converts the value to JSON with value_to_json and deserialises it into a RowPredicate with from_json_value, mapping a failure to an InvalidArgument error that says the value is not a RowPredicate. The turbofish syntax from_json_value::<RowPredicate> names the target type explicitly. map_err with a closure turns the deserialisation error into the crate's error type. Finally it calls pred.matches on the row and wraps the boolean in Value::Bool.

```mermaid
sequenceDiagram
participant Op as RowMatchesOp
participant J as json value
participant P as RowPredicate
Op->>J: value to json
J-->>Op: JSON
Op->>P: from json value
P-->>Op: predicate
Op->>P: matches row
P-->>Op: bool
```

## How the crate uses it
Lines: 32-32
The operator registry in the parent module, defined elsewhere, maps the name row/matches to this struct, and the operator kind enum lists RowMatchesOp. Because the predicate logic is in one place, a program that checks a row in an expression gets the same answer as a store that filters rows with the same predicate.
