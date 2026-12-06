## What this file is for
Lines: 1-29

This file finds the value leaves of an expression held as raw JSON. Config values often arrive as serde_json::Value before, or without, a full SExpression parse, so the same leaf-finding logic is needed for that form. It is a child module of sexpr and imports the parent with a glob, which gives it ValueWalk, ValueSlot and plan_value_sources from the walk module.

json_head returns the operator name and the argument slice of an array, using the question mark operator on Option and split_first, which splits a slice into its first item and the rest. json_lambda_body returns the last item of an array that has at least three items, using filter on an Option. Both borrow from the input, so lifetimes are elided.

json_plan asks plan_value_sources for the slots of a call, passing a closure that says whether argument i is a lambda that returns a function. The closure combines the helpers with and_then and is_some_and, and reads the operator lookup from the walk.

```mermaid
flowchart LR
A[json_value_leaves] --> B[collect_json_value_leaves]
B --> C[json_plan]
C --> D[json_head]
C --> E[json_lambda_body]
```

## Collecting leaves
Lines: 31-64

json_value_leaves returns a Vec of references to the leaves of a JSON value. The comment says the dead-branch fold of the walker is an SExpression idea and does not apply here, so every branch contributes. collect_json_value_leaves is recursive: if there is no plan, the value is itself a leaf and is pushed. Otherwise it takes the argument slice after the head and visits each slot, either an argument or a lambda body. The expect call is safe because a plan exists only for arrays. The lifetime a ties each returned reference to the input value.

## Mutable leaves and how the crate uses it
Lines: 66-98

json_value_leaves_mut is the mutable counterpart, for sites that rewrite descriptors in place, such as renames and code generation qualification. It returns a Vec of mutable references. The recursive helper takes the array mutably, iterates over the arguments with iter_mut and enumerate, and finds each slot by its argument index. A mutable borrow cannot be split by a plan lookup the way a shared one can, so the code looks up the slot per argument instead of indexing twice. For a lambda it uses as_array_mut and last_mut to reach the body.

How the crate uses it: the sexpr module re-exports json_value_leaves and json_value_leaves_mut, and callers pass a ValueWalk that carries the operator lookup. Code that walks a parsed SExpression has the matching method value_leaves defined in a sibling file.
