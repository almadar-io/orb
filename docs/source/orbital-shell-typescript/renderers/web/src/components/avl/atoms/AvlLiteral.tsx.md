## What this file is for
Lines: 1-10
This file defines AvlLiteral, the SVG atom that draws a literal value in the Almadar Visual Language, a leaf of an expression tree, as a small circle containing the value text. It belongs to the expression primitives tier. It starts with the use client directive and imports React and AvlBaseProps. AvlLiteralProps extends the base with a required string value and an optional size.

## The component
Lines: 11-20
AvlLiteral destructures its props with defaults: position zero, a size of 12, the primary color variable and opacity 1. The size is used as the circle radius. The value is always a string, so a caller must format numbers and booleans before passing them.

## What it draws
Lines: 21-48
The output is a group with two parts. The comment calls the first a simple circle leaf: a circle with no fill, a one pixel stroke and 50 percent opacity. The second is a text element centered on the same point, nudged one unit down, with a font size chosen by a conditional expression: 9 when the size is above 10 and 7 otherwise, so the text shrinks with the circle. The text is not clipped or truncated, so a long value can overflow the circle. The displayName line ends the file.

```mermaid
flowchart LR
A[value] --> B[Centered text]
C[size] --> D[Circle radius]
C --> E[Font size]
```

## How the crate uses it
Lines: 48-48
The atoms index re-exports it and the AVL entry exports it. The expression tree molecule uses literals for constant nodes. It keeps no state.
