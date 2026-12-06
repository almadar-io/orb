## What this file is for
Lines: 1-10
This file defines AvlBindingRef, the SVG atom for a binding reference in the Almadar Visual Language, the at-sign path used in expressions. It belongs to the expression primitives tier. The file starts with the use client directive and imports React and the AvlBaseProps type from the avl-theme library with the inline type keyword.

AvlBindingRefProps extends AvlBaseProps, which supplies position, color, opacity and class name. It adds a required path string and an optional size.

## The component
Lines: 11-23
AvlBindingRef is a React.FC of its props. The destructuring gives defaults for position, a size of 12, the primary theme color variable and opacity 1. The comment says the circle is auto-sized to fit the text. The component builds the label by putting an at sign before the path in a template literal, then computes the radius with Math.max of the size and a value that grows with the label length, 3.5 units per character plus 4. So a long path always gets a circle big enough to hold it, and a short one never shrinks below the size prop.

## What it draws
Lines: 24-53
The result is a group containing a circle with no fill, a 1.5 pixel stroke and a dash pattern of three on and two off, so it looks dotted, and a text element centered on the same point. The text uses textAnchor middle and dominantBaseline central to center it horizontally and vertically, with a font size of 10 and inherited font family. The displayName line follows.

```mermaid
flowchart LR
A[path prop] --> B[at plus path label]
B --> C[Radius from length]
C --> D[Dotted circle]
B --> E[Centered text]
```

## How the crate uses it
Lines: 53-53
The atoms index re-exports it, and expression tree molecules draw it for binding leaves. It keeps no state.
