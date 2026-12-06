## What this file is for
Lines: 1-57
This file is the layout algorithm for the Al-Jazari state machine picture: states drawn as gears on a line and transitions drawn as arms. The header says it is pure TypeScript with no React or DOM. The steps are: breadth first search from the initial state to order states by distance, spread the gears along an axis, route arms with forward arcs above, backward arcs below and self-loops above, and place guard icons at thirty percent along an arm and effect icons at seventy percent.

It imports FieldValue from core and the layout result types from a sibling types file. Module constants set the gear radius, spacing, padding, arc height, self-loop radius and the offset between parallel arms. The input types, LayoutState, LayoutTransition and LayoutInput, mirror core loosely so the file stays dependency-free, according to the comment. A direction option is ltr or rtl.

## Ordering and curve helpers
Lines: 58-117
orderStates finds the initial state, and with none returns the states in input order. It builds an adjacency Map from each state to its targets, then runs a queue-based breadth first search, marking visited names in a Set as they are queued. The queue uses array shift, with a non-null assertion because the loop condition guarantees an element. Unreachable states are appended at the end.

quadBezierPoint evaluates a quadratic Bezier curve at a parameter t with the standard formula, and is used both for label placement and for icon positions along an arm.

## Gears
Lines: 118-163
computeJazariLayout takes a LayoutInput and returns a JazariLayout. Default values for entity fields and direction come from destructuring defaults. With no states it returns a small empty layout. Otherwise it orders the states, builds lookup Maps, and computes the total width and the axis height from the constants. Each gear is an object with a center, a radius and initial and terminal flags. For rtl direction the gears are mirrored from the right edge.

## Arms
Lines: 164-284
It counts transitions between the same pair of states in a Map and then, while building arms, tracks an index for each pair so parallel transitions are shifted apart around the middle. Each arm looks up its two gears; if either is missing, it returns an empty arm. A self-loop is a cubic Bezier above the gear. A forward arc goes above the axis and a backward arc goes below; forward means a lower index for ltr and a higher one for rtl. The control point rises with the arc height plus the parallel shift. The start and end points are moved out to the gear perimeter, including the teeth, so arrows do not cover state names, with a guard against a zero distance. The path is an SVG string of a move command and a quadratic curve.

A guard icon is placed when the guard is not null, and its isAI flag is true when the guard is an array whose first element is call-service. An effect icon holds a count and names, where array effects are stringified with JSON.stringify. Both positions come from quadBezierPoint, or from fixed offsets for self-loops.

```mermaid
flowchart LR
A[LayoutInput] --> B[orderStates]
B --> C[gears]
C --> D[arms]
D --> E[JazariLayout]
```

## Result
Lines: 285-297
The function returns the width, height, gears, arms, axis position and endpoints, entity fields and direction, with the axis endpoints swapped for rtl and a padding fallback if a gear is missing. The Jazari diagram components and server-side SVG renderers, defined elsewhere, call this function.
