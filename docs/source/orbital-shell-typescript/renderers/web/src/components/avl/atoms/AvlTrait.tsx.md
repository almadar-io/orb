## What this file is for
Lines: 1-15
This file defines AvlTrait, the SVG atom that draws a trait in the Almadar Visual Language as a dashed elliptical ring around an entity, like an orbit, with an optional label. It belongs to the structural primitives tier. The file starts with the use client directive and imports only React. AvlTraitProps is declared on its own and does not extend the shared base props, since it uses a center, two radii and a rotation: cx, cy, rx, ry and rotation, plus label, color, opacity and class name. All fields are optional.

## The component
Lines: 16-28
AvlTrait is a React.FC of its props. It destructures them with defaults: center at zero, an x radius of 60, a y radius of 30, no rotation, the primary color variable and opacity 1. The component draws the whole ellipse in its own frame and tilts it with an SVG rotate transform.

## What it draws
Lines: 29-63
The output is a group whose transform rotates by the given angle around the center. Inside is an ellipse with no fill, a 1.5 pixel stroke and a dash pattern of four on and two off. When a label is given, a text element is placed just left of the ellipse's leftmost point, away from the center clutter as the comment says, anchored to its end so it grows outward to the left.

Because the group is rotated, the text would be rotated too. To keep it upright, the text carries its own transform rotating by the negative angle around its own position, which cancels the parent's rotation. This is the standard way to counter a parent transform in SVG. The displayName line ends the file.

```mermaid
flowchart LR
A[rx ry rotation] --> B[Rotated group]
B --> C[Dashed ellipse]
B --> D[Counter-rotated label]
```

## How the crate uses it
Lines: 63-63
The atoms index re-exports it and the AVL entry exports it. Orbital unit drawings place several traits at different rotations around one entity. It keeps no state.
