## What this file is for
Lines: 1-11
This file defines AvlSExpr, the SVG atom that draws an s-expression container in the Almadar Visual Language: a dashed rounded rectangle with a small tree icon in its corner, inside which an expression tree is laid out. It belongs to the expression primitives tier. The file starts with the use client directive and imports React and AvlBaseProps. AvlSExprProps extends the base with a width, a height and a label.

## The component
Lines: 12-22
AvlSExpr is a React.FC that destructures its props with defaults: position zero, a width of 140, a height of 80, the primary color variable and opacity 1. Unlike the circular atoms, its x and y mark the top left corner of the rectangle and not its center.

## What it draws
Lines: 23-62
The output is a group. The first element is the container rectangle: 6 unit rounded corners, a fill at 5 percent, a one pixel stroke and a dash pattern of six on and three off. Next comes the tree glyph in the corner, drawn with three small shapes: a circle for the root and two lines going down to the left and right for its children, at low opacity. The label, when given, is centered in the middle of the rectangle in a small font at 60 percent opacity. The displayName line ends the file.

```mermaid
flowchart LR
A[Props] --> B[Dashed container]
A --> C[Tree glyph]
A --> D[Centered label]
```

## How the crate uses it
Lines: 62-62
The atoms index re-exports it and the AVL entry exports it. Transition and guard drawings use it as the frame for an expression. It keeps no state.
