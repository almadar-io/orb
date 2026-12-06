## What this file is for
Lines: 1-13
This file defines AvlOrbital, the SVG atom that draws an orbital in the Almadar Visual Language as a circle, the outer shell that holds an entity and its traits. It belongs to the structural primitives tier. The file starts with the use client directive and imports only React. AvlOrbitalProps is declared on its own and does not extend the shared base props, because it uses a center and radius named cx, cy and r instead of x and y. All fields are optional: center, radius, label, color, opacity and class name.

## The component
Lines: 14-24
AvlOrbital is a React.FC of its props. The parameter list destructures them with defaults: center at zero, a radius of 80, the primary theme color as a CSS variable, and opacity 1. Because every prop has a default, the component can be drawn with no props at all.

## What it draws
Lines: 25-64
The output is a group with the class name and opacity. It contains an outer circle with no fill and a 2 pixel stroke in the chosen color, and a second circle of the same size filled with the color at 3 percent opacity, which the comment calls a subtle inner glow. When a label is given, a bold centered text element sits above the circle at the top, 8 units beyond the radius. The label uses the logical and operator so nothing renders without it. The displayName line ends the file.

```mermaid
flowchart LR
A[cx cy r] --> B[Shell circle]
A --> C[Glow circle]
A --> D[Label above]
```

## How the crate uses it
Lines: 64-64
The atoms index re-exports it and the AVL entry exports it first in the structural tier. Orbital unit and cosmic zoom drawings place entities, traits and pages inside it. It keeps no state.
