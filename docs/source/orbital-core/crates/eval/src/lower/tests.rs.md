## What this file is for
Lines: 1-3
This file is the unit test module of the lower module in the eval crate. It holds no production code. The line use super::* makes the functions under test visible, chiefly lower_sexpr, which turns an SExpression into an OirExpr, together with the helpers strip_literal_list_marker and raw_callbacks_as_lambdas. It also imports from_json_str and from_json_value to build test inputs from JSON.

Each test is a plain function marked with the test attribute. Tests in a child module named tests can reach private items of the parent, which is why this file can call lowering internals that the outside crate cannot.

## Stack depth, syntax names and error order
Lines: 4-104
The first test builds an expression 128 levels deep from nested if and plus calls, alongside the expected OirExpr, then lowers it on a thread created with std::thread::Builder and a 2 MiB stack. It proves the recursive lowering fits an ordinary worker stack. The closure passed to spawn is marked move so it owns the expression, and join returns a Result that reports a panic in the thread.

The second test checks that the word if inside a let binding pair is not lowered as an operator, and that a declared shape stays text. It also includes controls, a well-formed pair that must lower and a triple that must fail. The third test shows that when two children are both malformed, the error that comes out is the error of the first one, so error order follows argument order.

A helper named call builds an SExpression array from an operator name and arguments. Small helpers like this keep the tests short.

```mermaid
flowchart LR
A[call helper] --> B[lower sexpr]
B --> C[OirExpr]
C --> D[assert eq]
```

## Effects: batch, log and fetch
Lines: 106-296
The batch test lowers a persist batch built from JSON and unpacks the result with let-else patterns, panicking on the wrong variant. It checks that the entity list is Task and that the operation tuple was wrapped in the list call. The data_effects file is what produces this shape.

lowered_log_level is a helper that returns the level of a lowered log effect. The tests that follow use a closure to check debug, warn and error, a control that a missing level means Info, and a check that unknown levels or a number are refused.

Two operator tests check that an operator call keeps its bindings through collect_bindings. The sum and product tests check that plus and times accept any number of operands and that an n-ary sum folds to the left. Controls confirm that minus, divide and remainder with three operands are refused and that two operands still work. fetch_with is a helper that lowers a fetch with an options object, and the nearest test shows the field is present with its bindings and absent without the option.

```mermaid
flowchart LR
A[JSON input] --> B[from json value]
B --> C[lower sexpr]
C --> D[OirEffect variant]
D --> E[assertions]
```

## Markers, tab effects and retired operators
Lines: 298-417
A literal lowers to itself, and a malformed call yields an error whose text starts with a fixed prefix. The marker test checks that strip_literal_list_marker removes a leading list word and nothing else. The batch tuple test uses is_op_tuple and op_tuple from orbital_core_base, and verifies that a marked tuple and a bare tuple lower to the same text with only one marker.

The browser tab test lowers browser/tab-open with a request object, a key and emit routes. It matches the BrowserTab variant, checks the TabOp, then loops over TabOp::ALL to prove each tab operation lowers to an effect of the same name. A control shows a tab effect with no request, or with too many arguments, is invalid. The last test in this group shows that the retired oal operators no longer resolve, while os/path-join still does, by asking get_operator from the evaluator module.

## Sharing, callbacks and negation
Lines: 419-520
Two tests check that identical subtrees at different positions each lower in place, and that distinct subtrees do too, using closures that build the expected value each time. They guard against any caching that would reuse a node by mistake.

The callback tests concern raw callback bodies. A body in an array/map that reads item or index lowers to a Lambda, while a written fn lambda stays one lambda. raw_callbacks_as_lambdas rewrites the tree in place through a mutable reference, and the test compares the rewritten tree to the expected one, including a reduce that gets acc and item parameters. The control cases show written lambdas, value slots, quoted data and findIndex stay as written.

The last test, named after gap G-CROSS-450, checks that a one-argument minus lowers to a negation and a two-argument minus to a subtraction.

## How the rest of the crate uses it
Lines: 520-520
Nothing outside the lower module uses this file. It is compiled only for tests, and it protects the behaviors the effect and operator lowering files implement. The types OirExpr, OirEffect and TabOp are defined elsewhere.
