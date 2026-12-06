## What this file is for
Lines: 1-10
This file defines AvlGuard, the SVG atom that draws a guard in the Almadar Visual Language as a diamond outline with an optional label inside. A guard is the condition on a transition, and the diamond is the usual decision shape. It belongs to the behavioral primitives tier. The file starts with the use client directive and imports React and the AvlBaseProps type. AvlGuardProps extends that base with a size and a label.

## The geometry
Lines: 11-22
AvlGuard destructures its props with defaults: position zero, size 24, the primary color variable and opacity 1. It computes half the size and builds the polygon points as a template literal listing the top, right, bottom and left corners around the center. This is a rotated square, which is a diamond, drawn from four points.

## What it draws
Lines: 23-50
The output is a group holding a polygon with no fill, a 2 pixel stroke and round line joins, and an optional label. The label is centered on the same point using textAnchor middle and dominantBaseline central, in a small font. The logical and expression renders the text only when a label exists. The displayName line ends the file.

```mermaid
flowchart LR
A[size] --> B[Four corner points]
B --> C[Diamond outline]
D[label] --> E[Centered text]
```

## How the crate uses it
Lines: 50-50
The atoms index re-exports it and the AVL entry exports it. Transition drawings place a guard diamond on the arrow. It keeps no state.
