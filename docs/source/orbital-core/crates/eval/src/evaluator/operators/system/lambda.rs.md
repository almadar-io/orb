## What this file is for
Lines: 1-42

This file holds the operators that treat code as a value: fn builds a lambda, quote and quasiquote hold an expression as data, unquote is the hole marker, and behavior/apply and behavior/ref work with behavior values. It is a child of the system module and takes its names from the parent with use super star.

FnOp implements the Operator trait, which receives unevaluated SExpression arguments, the right shape for a form that must not evaluate its body yet. It requires at least two arguments, then matches the first one: a single string becomes a one element parameter list, an array keeps only its string entries with filter_map, and anything else is a TypeMismatch error. The body is cloned into an Arc, a reference counted pointer that lets the lambda share the body cheaply across threads. trace::adopt links the new Arc to the original expression for tracing, and Value::lambda wraps the parameters and body.

```mermaid
flowchart LR
A[fn args] --> B[parameters]
A --> C[body Arc]
B --> D[Value lambda]
C --> D
```

## Quote and its helpers
Lines: 44-86

QuoteOp is a unit struct. The function decoded takes a form name and an optional body string. A let else statement returns an error early when the body was not written as a string. Otherwise it calls decode_quote_body from orbital_core_base, converts the result with Value::from, and turns a None into an error with ok_or_else.

written_body is generic over a lifetime a: the returned string slice borrows from the args slice, so it cannot outlive it. It returns the first argument only if it is a string and the CallSite reports that position was a literal. CallSite is a trait object, passed as dyn, defined elsewhere. QuoteOp implements evaluate, and also overrides evaluation to return OperatorEvaluation::Site and apply_values, so the operator can run on already evaluated values while still knowing which arguments were literals.

## Quasiquote and holes
Lines: 88-194

A quasiquote is a quoted template with live holes. unquote_marker recognises a two element array whose head equals UNQUOTE_HEAD and whose second element is a number, using a nested match with a match guard and an at binding. non_data_kind walks a value recursively with find_map and returns the kind of the first thing that cannot be program data, such as a lambda, a sealed value or a blob. The match over Value is exhaustive, so a new variant forces a decision here.

count_markers counts holes in a template. fill_markers consumes a Value by ownership, rebuilding arrays and objects with into_iter and map, and replaces each marker with a clone of its hole value. instantiated checks the holes hold data and that the hole count matches the marker count before filling.

QuasiquoteOp evaluates the body, then evaluates each remaining argument with eval_expr, collecting into Result of Vec so the first failure aborts. UnquoteOp always errors, because unquote is legal only inside a quasiquote.

```mermaid
sequenceDiagram
participant Q as QuasiquoteOp
participant D as decoded
participant E as eval_expr
Q->>D: decode template
Q->>E: evaluate each hole
Q->>Q: instantiated fills markers
```

## Behavior values
Lines: 196-249

BehaviorApplyOp and BehaviorRefOp implement StrictOperator. behavior/apply takes a behavior value and an overrides value, rejects more than two arguments with an ArityMismatch, and calls apply_behavior_overrides from the schema behavior_value module in orbital_core_base. A None turns into a TypeMismatch. behavior/ref requires a string specifier, uses kind_error for other kinds, and calls behavior_ref in the same module.

The comments say these are twins of functions in the TypeScript packages, so both runtimes agree.

## How the crate uses it
Lines: 249-249

The system module re-exports all six structs. The operator table, defined elsewhere, registers them. The helper functions marked pub(super), such as non_data_kind and fill_markers, are visible to sibling modules in the system folder.
