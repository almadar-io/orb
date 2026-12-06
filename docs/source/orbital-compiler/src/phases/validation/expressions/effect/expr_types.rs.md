## What this file is for
Lines: 1-27
This file reports the type the validator infers for every node of every guard and effect, keyed by the node's path in the program. The module comment says the readers are tools that draw an expression, such as an inspector's circuit view, and that the types are the validator's own, read rather than checked. It lists the path scheme, which follows the IR call finder: guard and effects with an index, do with an index minus one, then and else for if, and so on.

The file defines a type alias Trace as a HashMap from a raw pointer to an OirExpr to an OirType, which lets the inference record a type for each lowered node by its address. It has two public functions. expression_types returns a BTreeMap from path to a type written in the lolo spelling. expression_narrowings returns the paths of nodes whose declared optional type the check narrowed to a present one, which a typed code generator unwraps there.

## Tracing every transition and tick
Lines: 28-111
Both public functions call traced with a boolean flag. traced builds a map of entity definitions, creates a GuaranteedPayloads value, and then loops over orbitals and inline traits. For each transition it builds an ExprReturnCtx, using the scopes object for the payload types and binding types of the transition event, and calls unit with the guard and effects. Ticks are handled the same way with the tick types.

unit takes an iterator of effects as impl Iterator with a lifetime. It defines a closure trace_of that either calls trace_narrowed_under, mapping the nodes to a placeholder boolean, or trace_types_under. The guard is lowered with lower_sexpr and walked first, and each effect is lowered and walked with the guard as its condition. Lowering can fail, and the let-else with continue skips an effect that does not lower.

```mermaid
flowchart LR
A[expression_types] --> C[traced]
B[expression_narrowings] --> C
C --> D[unit]
D --> E[walk]
```

## Walking source and lowered together
Lines: 113-168
piece repeats the path suffix rules used elsewhere, with a match on a head word and an index. walk reads the source expression and its lowered form side by side. If the trace has a type for the lowered node, found by casting the reference to a raw pointer, it inserts the path and a description of the type. A recognised call goes to call, a plain array pairs items with lowered items using zip, and an object pairs keys with lowered fields. A shape the lowering rewrote beyond these forms is simply left unnamed below that point.

## Matching calls to lowered forms
Lines: 170-287
call maps the arguments of one source call onto the lowered node. A closure named arg walks one argument with the path suffix for its head. A match on the OirExpr variant handles each lowering shape. A binary operator folds left, so and with three operands becomes nested BinaryOp nodes, and the code peels them off in reverse. Unary, conditional and lambda nodes map to known argument positions. A let call walks the binding values, applies a declared annotation from the optional third element with DeclaredShape::parse, and walks the body.

A general call with the same number of arguments maps one to one, with a special case for a raw callback body lowered to a lambda. The Effect arm matches on the effect kind: a set walks its value, an emit walks its payload, a fetch walks each option expression by key, a persist walks its data, and a custom effect looks up its arguments by name. Match guards with if on the argument count keep the shapes safe.

```mermaid
flowchart LR
A[walk] --> B[call]
B --> C[BinaryOp fold]
B --> D[let bindings]
B --> E[Effect variants]
B --> F[plain call args]
```

## Tests and use
Lines: 289-467
The tests build a one orbital program from JSON with a guard and effects, then check labelled paths. They show that guard nodes and effect arguments are labelled with types such as boolean, number, int and a list of strings, that let and if paths use body and then suffixes, that fetch filters and persist payloads are named, that presence guards produce narrowings, and that a payload read proven present by a when is a narrowing. They also show that an annotated let value takes its annotation when inference leaves it untyped, and that a null operand takes the type its position requires.

Outside the validator, the inspector reads expression_types, and the typed code renderers read expression_narrowings.
