## What this file is for
Lines: 1-53

This file turns an OirExpr, an authored expression, into the step IR defined in the parent step module. Control forms such as if, and, or, when, default, let and do become basic blocks. A strict operator becomes a call on evaluated operands. A site operator becomes a site call, with a lifted function for each lambda or lazily evaluated operand. An effect becomes one instruction over the values of its child expressions. Anything with no value entry yet is refused by name and never approximated.

StepRefusal is the error type. It is an enum with five arms: Quoted for forms that only mean something inside another, FormOperator, NoMode, CollectionNode carrying a static string slice, and Malformed. Most arms hold a String naming the offender. The enum derives Ord and Eq, so refusals can be compared in tests.

CallMode and CallHead describe what the operator table says about a call head: an operator with an evaluation mode and lazy operand positions, or an effect. The table itself lives in the language registry and is reached through a closure. RootLayouts holds optional Repr values for the entity, payload and config roots. A root with None is a dynamic value.

```mermaid
flowchart LR
A[lower_step] --> B[Lowerer]
B --> C[Builder]
C --> D[mark_moves]
B --> E[StepRefusal]
```

## Builder
Lines: 55-132

Pending is a block under construction, where the terminator is still an Option. Builder holds one function under construction: parameters, how many are its own, captured outer values, the pending blocks, the current block index, the next value number and a stack of scopes for named bindings.

Its methods are small. value hands out the next ValueId, block pushes a new pending block and returns its BlockId, emit appends an instruction to the current block, end sets the terminator, and local searches the scopes from innermost outward, using rev and find_map with nested closures. finish consumes the builder by taking self by value, so it cannot be used again, converts each Pending into a Block with expect on the terminator, and calls mark_moves.

## Use analysis and moves
Lines: 134-229

handed_over returns mutable references to the Arg uses in an operation that pass a value over, last first. It is a match that returns a Vec of mutable borrows, so the borrow checker must see that the references do not alias; the flat_map and rev calls build them from iter_mut. uses returns the plain value ids an operation reads.

mark_moves decides which uses are the last use of a value. It builds a map from each value to its home block, then a set of values that leave their home block or are parameters, which are never moved. A second pass walks each block backwards, using a closure called visit that marks an Arg as moved the first time a value is seen going backwards. A final pass clears the move flag when a later instruction only reads the value. The closure captures a set mutably, which is why it is passed by mutable reference to for_each.

## The Lowerer and its helpers
Lines: 231-326

Lowerer holds a reference to RootLayouts, a trait object reference of type dyn Fn for the operator mode lookup, a stack of Builders, a list of finished functions and a source counter. The lifetime parameter a ties the borrows to the caller's data. Lowered is a type alias for Result of ValueId and StepRefusal.

lookup finds a name in the function at a given level, and if it is bound only in an enclosing function it adds a capture parameter, recursing outward with the question mark operator. choose builds a branch with then, else and join blocks, and takes two closures bound by impl FnOnce that each lower one arm. The join block's parameter is the answer. binding lowers a binding, resolving locals first and then reading from a root with resolve_path, boxing typed reads. lift pushes a new Builder, lowers a body, pops it, and records the finished function plus its captures.

```mermaid
sequenceDiagram
Lowerer->>Lowerer: expr
Lowerer->>Builder: choose blocks
Lowerer->>Builder: lift pushes Builder
Builder->>Lowerer: StepFunction
```

## Calls, forms and expressions
Lines: 328-511

call matches the table's answer for the head. Strict lowers all operands and emits a Call. A Form head is refused. An Effect head becomes a HostEffect. A missing mode is refused with NoMode. For site operators it builds SiteOperand values: a lambda or a lazy position is lifted into a Callable, and a plain string not starting with an at sign is marked literal. The let else syntax is used to bail out early.

form handles do, when, default and let, and returns an Option so that other names fall through to call. It destructures slices with patterns such as the pair of a first and second item, and returns Malformed when the shape is wrong. let pushes a scope, binds each name and value pair, lowers the body and pops the scope.

expr is the big match. Literals box a constant, arrays and objects lower items into a List or Record, and and and or lower through choose to short-circuit. Other binary and unary operators map to operator names. Conditional uses choose, Lambda becomes a Closure, the collection nodes are refused, and an Effect lowers its child expressions.

## lower_step and the tests
Lines: 513-689

lower_step is the public entry. It creates a Lowerer with a function-zero builder, lowers the expression, ends with a return and builds every function into a StepModule. It uses expect where an invariant is guaranteed.

The tests define a fake operator table with a mode function, helper constructors, and then compare the Display text of the lowered module with exact strings. They cover a strict call with moves, and short-circuiting through blocks, let with default, typed root reads, lifted lambdas and captures, literal keys, lazy operands, quote, host effects and refusals by name. The rest of the crate uses lower_step to feed code generators with StepModule values.
