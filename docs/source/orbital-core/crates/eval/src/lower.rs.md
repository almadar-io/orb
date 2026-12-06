## What this file is for
Lines: 1-35

This file lowers an S-expression to an OirExpr, the intermediate expression type from orbital_core_base. The header says it is stateless, reading no schema but only the installed operator table, so every consumer, the compiler's resolver and the shells, shares one lowering.

The imports bring in the OIR effect, expression and value types, the SExpression types and several standard library items: Cow, RefCell, HashMap and Rc. LowerError is an enum deriving Debug, Clone, PartialEq and thiserror's Error; its single InvalidSExpr variant carries a String, and the error attribute gives the display message. lower_sexpr is the public entry point: it makes an ExprLowerer and calls resolve_sexpr. recognized_call_head decides if an array is a call. It returns the operator name only when it is a known operator in the registry, an evaluator operator or a known effect name, using then_some on a boolean. strip_literal_list_marker is re-exported with pub use.

```mermaid
flowchart LR
A[lower_sexpr] --> B[ExprLowerer]
B --> C[recognized_call_head]
B --> D[NodeLowerer]
D --> E[OirExpr]
```

## Raw callbacks as lambdas
Lines: 37-142

A callback can be written as a raw body such as array/filter with an equality test and no fn wrapper. lower_raw_callback looks up the operator's raw callback parameter names and the lambda argument position from the registry. If the written form is not already a lambda and the lowered body reads one of those names, it takes the body with std::mem::replace, leaving a Null in its place, and rebuilds it as OirExpr::lambda. The let else statements return early when anything needed is missing.

is_lambda_form checks for an array whose head is fn, and binds_element checks the collected bindings for a local with one of the names. raw_callbacks_as_lambdas does the same rewrite on the S-expression itself. The helper with_lambdas returns Option of a rewritten expression, so unchanged nodes stay shared and are not cloned. It leaves quoted forms alone. It builds a new item vector lazily with get_or_insert_with only when a child actually changes, a copy on first write pattern.

## Iterative lowering
Lines: 144-262

Lowering is done without recursion, so deep expressions cannot overflow the stack. LowerChild is an enum: an input node found by address, or an owned expression. LowerInput keeps the expression inside an Rc of Cow, so it is either borrowed or owned, plus a table of locations and a map from node address to location. LowerInput::new walks the tree once with an explicit pending vector and fills these. The method expression follows parent links up and then walks down again to give back a reference to a node.

ExprLowerer::resolve_sexpr runs a work stack of two kinds of items, a local enum Work: Visit and Assemble. Visiting a node runs a NodeLowerer in discover mode, where its resolve_sexpr calls only record the requested children and return a placeholder Null. Then it pushes an Assemble item and the children's Visit items. When assembling, it takes the finished child results from the results vector with split_off and runs the same NodeLowerer code again in answer mode, where each request returns the next ready result from an iterator. The same node rules therefore run twice, once to find children and once to build the node.

```mermaid
stateDiagram-v2
[*] --> Visit
Visit --> Assemble : children found
Visit --> Visit : child
Assemble --> [*] : result pushed
```

## Node rules
Lines: 264-350

NodeLowerer holds two RefCell fields so methods can change them through a shared reference. resolve_sexpr and resolve_owned either answer from the iterator or record a request and return Null. resolve_node is the rule table: null, bool and number become the matching OirExpr; a string beginning with an at sign becomes a binding if OirBinding::parse accepts it; an array is a call if recognized_call_head says so, and otherwise a literal array whose items are lowered and collected into Result; an object lowers each field into OirFields.

The long comments explain gap G44 and G-LOLO-OP-ARRAY-DEMOTION: a list of strings such as positive, negative and neutral must not be turned into a call, and real canonical operators must not be demoted to literals.

## Calls and effects
Lines: 352-789

custom_effect_call lowers a substrate operator to an OirEffect::Custom, treating a trailing object with an emit key as the completion events and naming the positional arguments arg0, arg1 and so on.

resolve_sexpr_call is a large match on the operator name. First it enforces the registry's max arity, skipping substrate operators and operators with side effects, and returns a LowerError for too many arguments. The match then covers comparisons, logical operators, arithmetic, if, and a long list of effects, each routed to a resolve method defined in the child modules: emit, persist, fetch, set, navigate, render-ui, notify, log, call-service, credentials and access checks. Operators in the os and browser families have their own arms, with split_watch_trailing and extract_watch_only_emit separating options from an emit configuration. A match arm with a guard, such as one that tests TabOp::from_name, lets one arm cover a whole family.

The let arm lowers bindings with an optional shape string, and fn lowers a lambda with parameters from a string or an array. The final wildcard arm lowers all arguments and calls lower_raw_callback before building OirExpr::call.

## Binary helpers and values
Lines: 791-864

variadic_binary_op left folds an associative operator such as and, or, plus and times over all arguments. The comment explains a bug where binary_op kept only two arguments and silently dropped the third in an or. binary_op and unary_op take a closure with an Fn or FnOnce bound; the generic F: FnOnce bound lets the caller pass a function or a closure building the OirExpr. sexpr_to_value converts an SExpression to an OirValue recursively.

## Submodules and crate use
Lines: 866-872

Four submodules, data_effects, io_effects, options and ui_effects, are declared at the end and hold the effect resolving methods; a test module is gated by cfg test. The crate root exports this module as lower. The compiler's resolver and the shells call lower_sexpr and the helpers, so there is a single lowering.
