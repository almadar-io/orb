## What this file is for
Lines: 1-13
This module renders the scaled-diagram pattern, the Rust counterpart of ScaledDiagram.tsx. The original wraps a fixed-size diagram and shrinks it to fit the container width, never enlarging it, anchored top-left, in a box as tall as the scaled diagram. Here the wrapped diagram is the first child that the Rust renderer can draw, and it is laid out at the scale directly so its hit regions and text scale along.

The imports show the neighbours: frame from the draw module, scene helpers from the crate scene module, gap_once for one-time diagnostics, the error type and serde_json Value. A constant MIN_DIAGRAM_WIDTH of 200 says a narrower diagram is not worth scaling.

## Finding the child
Lines: 15-48
Three private helpers walk a JSON tree. type_of takes a node and returns Option of a borrowed str. It uses as_object with the question mark operator, which returns None early from a function that returns Option. It reads type from the node or from a nested props object, using or_else to try the second place lazily.

children_of returns a Vec of references into the node. A match handles the case where children is an array, a single object (bound with the at pattern single @ Value::Object) or anything else. Returning references rather than clones is ownership by borrowing: the vector cannot outlive the tree.

first_diagram searches depth first. For each child it checks is_scene_pattern with is_some_and, then recurses, so wrapper boxes are looked through.

```mermaid
flowchart LR
A[first_diagram] --> B[children_of]
A --> C[type_of]
A --> D[is_scene_pattern]
A --> E[map]
```

## The map function
Lines: 50-71
map uses let else to bail out when no child exists: it logs through gap_once under a stable key and returns the NothingToDraw error variant. Then scene_size gives the child natural width and height, and the question mark propagates errors.

The scale is a match with a guard. When a viewport exists and the child is at least the minimum width and has positive height, scale is the viewport width over the child width, capped with min at 1.0, so it never grows. Otherwise scale is one. The child is mapped through map_scene at the scaled size. If a viewport was given, frame computes the padded size and the packet width and height become the larger of old and new values. Finally the packet pattern name is overwritten with scaled-diagram.

## Tests
Lines: 73-144
Three tests use a fixture JSON state machine included at compile time with include_str. They check that a wide diagram shrinks to half width and does not grow in a wide container, that a tap on a scaled state region still emits STATE_CLICK with the right state id, and that a box of arbitrary widgets or an empty scaled-diagram returns NothingToDraw while a direct child works.

```mermaid
stateDiagram-v2
[*] --> Natural
Natural --> Scaled : container narrower
Natural --> Natural : container wider
Scaled --> [*]
```

## How the crate uses it
Lines: 50-71
The diagram module dispatch calls map for the name scaled-diagram. This file in turn calls back into the crate scene module, so a scaled diagram can wrap any other scene pattern such as the state machine view.
