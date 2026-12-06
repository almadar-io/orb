## What this file is for
Lines: 1-33
This small file defines the arity rule for an operator, meaning how many arguments it takes, and one function that looks the rule up. It sits in the sexpr folder of the compiler's validation phase and is private to that folder except for the ArityRule type, which the folder's mod file re-exports.

ArityRule is a plain public struct with a min of type usize and a max of type Option of usize. The comment says None means unlimited. Using Option for an optional bound is the usual Rust way to say a value may be absent, and it forces the reader to handle the unbounded case.

```mermaid
flowchart LR
A[get_arity_rule] --> B[is_substrate_op]
A --> C[browser prefix]
A --> D[get_operator]
D --> E[ArityRule]
```

## The lookup
Lines: 9-33
get_arity_rule takes an operator name and returns an Option of ArityRule, visible inside the crate. It has two early exits that return None. Substrate operators such as llm and workspace are async effects with a trailing options object and their own validation, so no static rule applies, and the check is crate::phases::resolve::is_substrate_op, defined elsewhere. Operators whose name starts with browser/ carry a trailing emit envelope beyond their positional arity and have dedicated validation, so they also return None.

For anything else it calls crate::embedded::get_operator, the canonical operator table, and uses Option::map with a closure to build an ArityRule from the metadata. The minimum is cast with as usize, and the maximum, an optional number, is mapped the same way. A name outside the table has no rule, because it is not an operator.

## How the crate uses it
Lines: 33-33
The sibling validate module, defined elsewhere in this folder, is expected to call get_arity_rule when it checks a call form against its operator. The mod file re-exports ArityRule publicly so other modules can name it.
