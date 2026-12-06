## What this file is for
Lines: 1-16
This module supplies the operator lookup that a value walk needs. The header explains the split: the kernel crate owns the one interpreter that walks an expression and finds which leaf values it can yield, as a method named value_leaves on SExpression. The operator registry lives in the compiler, so this file only provides the lookup and names no operator.

operator_return takes an operator name and returns an Option of OperatorReturn. It calls get_canonical_operator from the sibling module, and the Option map method builds an OperatorReturn from the metadata: the declared return semantics and a flag set when the return type is function. The result is None when the name is not an operator.

## Two walks
Lines: 17-33
all_sources and live_sources both return a ValueWalk with a static lifetime. The lookup field holds a reference to the function operator_return. A function item coerces to a reference to a trait object, so the walk can call it without knowing where it lives. The static lifetime is allowed because a function has no borrowed data.

The two differ in one flag. all_sources has skip_dead_branches false, so every branch of every value source counts. live_sources has it true, so a branch whose condition can never fire adds nothing. The comment says the second is for the emitter side, since a dead control is not an emitter. Both are crate visible.

```mermaid
flowchart LR
A[get_canonical_operator] --> B[operator_return]
B --> C[all_sources]
B --> D[live_sources]
```

How the crate uses it: validation passes that trace where a value comes from call all_sources or live_sources and hand the result to the kernel walker. The ValueWalk and OperatorReturn types are defined in the base crate.
