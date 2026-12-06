## What this file is for
Lines: 1-8
This file holds the animation operators, the anim family of game operators. The module comment says they are pure and total, meaning they have no side effects and return a value or a typed error for every input. It lives under the operators folder of the eval crate. Imports bring in the macros module, which defines require_arity and require_number, and everything from the parent module through use super::star, which gives StrictOperator, BindingContext, EvalResult, EvalError and Value.

Each operator is a unit struct, a struct with no fields, with an impl of StrictOperator. A strict operator receives its operands already evaluated, as a slice of references to Value. Using a unit struct for each operator costs nothing at run time, and the dispatch table in operators.rs maps a name like anim/frame-at to the matching variant of OperatorKind, which wraps the struct.

## frame-at and sheet-rect
Lines: 9-72
AnimFrameAtOp implements anim/frame-at. The macro require_arity checks that at least three arguments were given, and require_number reads each of the first three as a number or returns a typed error. A macro does this so the early return and the message are written once. The optional fourth argument says whether the animation loops, and a match on args.get(3).copied turns a missing argument into true and calls boolean on a present one. Two checks return an InvalidArgument error: a frame duration of zero, and a frame count that is not positive. The error is built with into, which converts an EvalError into the crate's OrbitalError.

The math is a floor of elapsed over duration. In loop mode it takes the remainder and adds the frame count if the remainder is negative, which makes the modulo work for negative times; in non-loop mode it clamps at the last frame with min. The result is a Number.

AnimSheetRectOp implements anim/sheet-rect. It takes a frame index, the number of columns, and the frame width and height, refuses non-positive columns, and computes the source x and y of the frame in a sprite sheet. The result is an object built from a ValueMap with keys sx, sy, sw and sh. Note the tuple destructuring in let to name both results at once.

```mermaid
flowchart LR
A[Evaluated operands] --> B[require_arity]
B --> C[require_number]
C --> D[Checks]
D --> E[Value]
```

## direction-from-delta
Lines: 74-120
AnimDirectionFromDeltaOp implements anim/direction-from-delta. It reads dx and dy and an optional ways count, default 4, and accepts only 4 or 8. It calls libm::atan2 for the angle, which is a software math function that behaves the same on every platform, in contrast to the platform's own float functions. The comment notes that screen coordinates have the y axis pointing down.

The angle is divided by the bucket size, rounded and wrapped with rem_euclid, which gives a non-negative remainder, and the result is cast to an integer index. A match maps the index to a direction word: eight names for eight ways and four for four. The last arm of each match returns right for an index outside the range, so the match is exhaustive over i64. The function returns the word as a string Value.

## Tests and use
Lines: 122-150
The test module defines eval, which parses a JSON string into an SExpression and runs eval_expr with a default context, and error_text, which formats the error. One test checks a frame index computed for an elapsed time, that a zero duration and a zero frame count each name their argument in the error, that zero columns name cols, and that a sheet rect for frame 5 in four columns has an x of 16.

The rest of the crate reaches these operators only through get_operator in operators.rs, where the three names are mapped. How a program calls them is defined by the operator table and not shown here.
