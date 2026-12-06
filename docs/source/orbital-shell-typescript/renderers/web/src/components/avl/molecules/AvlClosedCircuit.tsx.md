## What this file is for
Lines: 1-32

This file defines AvlClosedCircuit, an SVG picture of a state machine laid out as a ring: states sit on a circle and curved arrows join them, so the whole machine reads as a closed circuit. It belongs to the avl molecules folder and composes five atoms: AvlState, AvlTransition, AvlEvent, AvlGuard and AvlEffect. The ringPositions helper comes from lib/avl-layout, which is defined elsewhere.

The file declares three exported interfaces. AvlClosedCircuitState holds a name. AvlClosedCircuitTransition holds from and to state names and optional event, guard and effects list. AvlClosedCircuitProps holds the states, the transitions, and optional className, color and animated. An interface describes the shape of a plain object, and the optional markers let callers omit fields.

A module variable avlCcId is a counter used to make unique svg ids.

## Setup in the component
Lines: 33-54

The component is a React.FC with defaults: color is the primary theme variable, animated is false. React.useMemo with an empty dependency list runs once per instance, bumps the counter and returns an object with three ids for a glow filter, a gradient and an arrow marker, all sharing a base name. Unique ids matter because SVG definitions are global to the page.

Constants fix the geometry: center at 300 by 200, ring radius 120, and a state box of 80 by 32. positions comes from ringPositions for the number of states. stateIndex is a Map from state name to index, built from an array of pairs, so a transition can find its endpoints by name in constant time.

## Definitions and ambient decoration
Lines: 55-92

The svg has a fixed view box of 600 by 400. The defs element holds a blur filter built from feGaussianBlur and feMerge, a diagonal gradient with three stops of changing opacity, and an arrowhead marker. When animated is true, a style element adds a keyframes rule named avl-cc-flow that moves the dash offset. Two faint circles mark the ring and the center as ambient decoration.

```mermaid
flowchart LR
A[Props] --> B[ringPositions]
A --> C[stateIndex map]
B --> D[Transitions]
C --> D
```

## Drawing each transition
Lines: 93-182

transitions.map returns a group per transition, or null when either endpoint name is not in the map. This early return keeps bad data from crashing the render. For a valid pair the code takes the positions, the distance and the unit direction, and shortens both ends so the arrow stops just outside the state boxes: it moves the start out by half a box plus four pixels and the end back by half a box plus eight.

The curve uses the same quadratic idea as the AvlTransition atom: the control point is the midpoint pushed along the perpendicular by a quarter of the distance, and the sign flips so the curve bows outward from the ring center. This file repeats that calculation inline rather than calling the atom. The path uses the gradient as stroke, the marker as end, and a dash plus CSS animation when animated.

Below the path, an event label uses AvlEvent when tr.event is set, a guard uses AvlGuard, and the effects list maps to one AvlEffect each, spread horizontally around the midpoint using index arithmetic. The optional chaining operator on tr.effects returns undefined if no list exists.

## States and how the crate uses it
Lines: 183-207

Finally, states.map places one AvlState atom per state, offset by half its size so the position is the box center, keyed by name. A small dot marks the center, and displayName is set.

The file exports the component and the three types. Which parent screens use it is defined elsewhere.
