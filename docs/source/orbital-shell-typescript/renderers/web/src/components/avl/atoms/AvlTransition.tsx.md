## What this file is for
Lines: 1-20

This file defines AvlTransition, the smallest drawing piece for a state-machine arrow in the AVL diagrams. It sits in the avl atoms folder of the web renderer, and it is a pure SVG component: it takes two points and draws a line or a curve between them with an arrowhead and an optional text label.

The first line is the use client directive, which tells a React framework that this module runs in the browser. The AvlTransitionProps interface lists the inputs: the four coordinates x1, y1, x2, y2, an optional curved flag, an optional curveAwayFrom point, a label, a color, an opacity and a className. An interface in TypeScript describes the shape of an object; the question marks make a field optional.

## A counter for unique marker ids
Lines: 21-37

A module level variable called avlTransitionId starts at zero. SVG markers are referenced by id, and ids must be unique on a page, so each component instance needs its own. The component is declared as a React.FC of AvlTransitionProps, a typed function component, and its parameter list destructures the props and gives defaults: curved is false, color is the CSS variable var(--color-primary), and opacity is 1.

React.useMemo with an empty dependency array runs its callback once per component instance and keeps the result. Inside, the counter goes up by one and the function returns an object holding the arrow id. Memoization here means the id stays stable across re-renders, while module state makes it differ between instances.

```mermaid
flowchart LR
A[Module counter] --> B[useMemo]
B --> C[Arrow id]
C --> D[Marker def]
D --> E[Path markerEnd]
```

## Geometry for the curve
Lines: 38-69

The code computes the midpoint mx, my and the vector dx, dy between the points. The length len falls back to 1 through the or operator when it would be zero, which avoids a division by zero. The curvature is a fifth of the length. A perpendicular unit vector is found by rotating the direction: perpX is minus dy over len and perpY is dx over len.

When curveAwayFrom is given, the code tests the point the curve would bow to. If that point is closer to the given center than the midpoint is, both perpendicular components flip sign, so the curve bows outward. The control point cpx, cpy is the midpoint pushed along the perpendicular. The path string d is a quadratic Bezier, written M then Q, when curved is true, and a straight L line otherwise. The label position uses the curve's own midpoint formula, which for a quadratic Bezier at one half is a quarter of the start, twice the control and the end.

## The rendered SVG
Lines: 70-111

The return value is JSX. A g element carries className and opacity. Inside, a defs element holds a marker with id from the memo. The marker draws a small triangle path filled with the color, and orient auto turns it to follow the line direction. The visible path has no fill, a stroke of the color, a width of 1.5, and markerEnd pointing at the marker through a url reference built in a template string.

The label renders only when label is truthy, using the short circuit and operator that React treats as nothing for a false or empty value. The text is centered with textAnchor middle and lifted six pixels above the line. The last line sets displayName, which gives React dev tools a readable name.

## How the crate uses it
Lines: 110-110

The atoms index file re-exports AvlTransition and its props type as part of the behavioral primitives tier. Larger molecules in the same folder draw transitions through it. This file does not say which ones; that lives in those files.
