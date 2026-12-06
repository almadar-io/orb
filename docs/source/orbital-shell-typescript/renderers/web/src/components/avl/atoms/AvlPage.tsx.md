## What this file is for
Lines: 1-10
This file defines AvlPage, the SVG atom that draws a page in the Almadar Visual Language as a small square sitting on the boundary of an orbital. It belongs to the structural primitives tier. The file starts with the use client directive and imports React and AvlBaseProps. AvlPageProps extends the base with an optional size and label.

## The component
Lines: 11-21
AvlPage destructures its props with defaults: position zero, size 12, the primary color variable and opacity 1. It computes half the size once, so the square can be centered on the given point by offsetting its corner by half in each direction.

## What it draws
Lines: 22-54
The output is a group. The comment calls the square a small square on boundary: a rectangle of the given size, filled with the color at 30 percent opacity and outlined with a 1.5 pixel stroke. Note that the opacity attribute on the rectangle applies to both fill and stroke. When a label is given, a small centered text element is placed below the square, half the size plus 12 units under the center. The displayName line ends the file.

```mermaid
flowchart LR
A[Center point] --> B[Square on boundary]
A --> C[Label below]
```

## How the crate uses it
Lines: 54-54
The atoms index re-exports it and the AVL entry exports it. Orbital unit molecules put one page square on the circle for each page the orbital has. It keeps no state.
