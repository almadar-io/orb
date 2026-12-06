## What this file is for
Lines: 1-39
This is the root of the operators module in the eval crate. It holds the traits every operator implements, the helpers that evaluate operands, the one dispatch table from operator name to operator, and the core expression evaluator eval_expr. The module comment lists families such as arithmetic, comparison, logic, array, string, math and control flow, but the table below has many more.

EvalResult is a type alias for a Result of Value or OrbitalError, so every operator returns the same type. The Operator trait is the contract: evaluate takes the unevaluated argument expressions and the binding context, and returns a result. Two methods have default bodies. evaluation says how the operator takes its operands, with Form as the default, citing rule EXEC-EVAL-3b. apply_values is the entry that compiled code calls with operands already evaluated, and it defaults to None, meaning the operator evaluates its own operands. A default method in a trait lets implementers override only what they need.

## Strict and owning operators
Lines: 41-155
CallSite is a trait, with a Sync supertrait, for what only the call site knows: whether an operand was written as a literal string and how to invoke a callable operand. StrictOperator is the simple case: an operator that reads every operand as a value, with a single apply method that takes a slice of references to values. A blanket impl, impl of Operator for any type T that implements StrictOperator, gives every strict operator the Operator methods for free. It evaluates through apply_strict, reports the Strict evaluation, and implements apply_values by collecting references. A blanket impl is how Rust adds behaviour to every type that meets a bound.

OwningOperator is for operators that keep or change an operand, such as appending to a list. Its apply_owned receives a mutable slice of owned values, so a value nothing else holds can be changed in place. A blanket impl for this trait would conflict with the one above, since Rust cannot tell the two bounds apart, so the file uses a macro instead. owning_operator takes a list of types and writes an Operator impl for each one, calling apply_owning. The dollar-crate path in a macro names this crate no matter where the macro is used.

apply_owning and apply_strict both avoid heap allocation for small calls. INLINE_OPERANDS is 4, and when an operator has four or fewer arguments they are kept in fixed-size arrays on the stack, using Default::default to fill them. apply_strict has a closure, bound, that returns a borrowed value for a plain binding, so a reader that needs only part of a large value does not clone it, unless a trace is recording. Otherwise each operand goes through eval_expr and the question mark. The longer path uses vectors.

```mermaid
classDiagram
Operator <|-- StrictOperator
Operator <|-- OwningOperator
Operator --> CallSite : apply_values
```

## Modules and the dispatch macro
Lines: 157-258
A long list of pub mod lines declares one module per operator family: arg_types, kind, macros, anim, array, bit, bytes, mem, signal, kernel, cast, csv, digest, jws, color, ease, format, geo, grid, i18n, json, logic, math, noise, object, path, prob, row, string, system, tree, vector, xml and yaml, among others. A matching list of pub use with a glob star re-exports each family's items, so the dispatch table can name them. Two small functions, raw_callback_params and callback_index_position, look up the operator by name and ask its OperatorKind.

operator_dispatch is a macro that is declared once and writes two things from the same list of arms. It writes the constant DISPATCHED_NAMES, a slice of every name, and the function get_operator, which is one big match from the name to an OperatorKind value. The pattern in the macro accepts several alias names separated by pipes before the arrow. The comment says the function returns an OperatorKind, a stack value enum, instead of a boxed trait object, so a lookup does no allocation and no virtual call. Generating the name list and the function from one source means they cannot drift apart.

```mermaid
flowchart LR
A[operator_dispatch] --> B[DISPATCHED_NAMES]
A --> C[get_operator]
C --> D[OperatorKind]
D --> E[Operator]
```

## The dispatch table
Lines: 260-738
The macro invocation lists every operator name and the OperatorKind variant it maps to. The arms are grouped by comments. Arithmetic and comparison come first, with an alias so that the single and double equals sign both mean equality. Logic, array and string operators follow, with a comment noting that a bare concat is deliberately not an alias because it is ambiguous. Then come cast, json, tree, csv, xml, yaml and path operators, math, control flow such as do, when and let, lambda forms such as fn and quote, reduce, object operators, time operators, validation operators, and several waves of extras. The later groups include bit, bytes, mem, signal and kernel operators, base64, hashes, hmac, signature and encryption operators, gzip, tar and brotli, formatting and i18n, composition stubs for behavior operators, prob sampling operators, and game helpers for math, vectors, geometry, grids, animation, color, easing, noise and path finding, ending with os/path string operators that do no operating system access.

A few details are visible. Composition operators such as behavior/compose map to a stub variant that carries the name as data, with a comment saying the real implementation lives in the compiler. Names are plain string literals, so a typo is a missing operator, not a compile error. The crypto names here map to the functions in the base crate's codec module, seen elsewhere in this lesson set, though this file does not show that link.

## eval_expr and eval_node
Lines: 740-843
eval_expr is the core evaluator, used by every operator. If a trace is active, it routes through the trace module with eval_node as the step function, passing a function as an argument. Otherwise it calls eval_node directly. The doc says the kernel trusts validated types: an operator raises where it reads an argument of the wrong kind, and no per-argument signature check runs here.

with_operand is a helper generic over the result type R that takes a closure through impl FnOnce. For a plain binding it passes a borrowed value from resolve_borrowed to the closure and so avoids a clone. Otherwise it evaluates the expression and passes a reference to the temporary.

eval_node matches on the S-expression. Null, Bool and Number become values. A String that starts with an at sign is a binding: a missing binding gives Null, so guards can check existence with a not-equals null test, except a client-only trait frame, which stays as text. An Object evaluates each value into a map built with a capacity. An Array is a call or a literal. An empty array is an empty array value. If the first element is a string, a bare concat is rejected with an UnknownOperator error. get_operator finds an operator, the declared signature's arity is checked and an ArityMismatch error is returned for a wrong count, and then operator.evaluate runs with the remaining elements. inspect_err logs a debug line when the operator raises. A head containing a slash that the installed table does not know is refused, as the comment says, by the naming rule. Anything else is a literal array whose elements are evaluated, collected into a Result of a vector with the question mark.

Every operator file in the sibling folder implements one of the traits defined here, and the context and map memo modules call eval_expr. Those files are defined elsewhere.
