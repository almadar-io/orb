## What this file is for
Lines: 1-14
This file defines AvlBinding, the SVG atom that draws a data binding in the Almadar Visual Language: a dotted line between two points with an at sign at its midpoint. It sits in the data primitives tier of the AVL atoms. The first line is the use client directive, and the only import is React.

AvlBindingProps declares the two end points as required numbers, x1, y1, x2 and y2, and optional label, color, opacity and class name. Unlike most atoms it does not extend the shared base props, because a binding is positioned by two points and not one.

## The component
Lines: 15-30
AvlBinding is a function component typed as React.FC of its props. The parameter list destructures the props with defaults: the primary theme color as a CSS variable and opacity 1. Before rendering, it computes the midpoint of the line by averaging the coordinates. These values are derived on each render from the props, so the component needs no state.

## Line, symbol and label
Lines: 31-71
The output is an SVG group. A line element runs between the two points with a one pixel stroke, a dash pattern of two on and three off for the dotted look, and 60 percent opacity. A text element at the midpoint, a little above it, draws the at sign in bold, centered with textAnchor middle. If a label is passed, a second smaller text element sits below the midpoint at 60 percent opacity. The conditional uses the logical and operator, so no element is made when the label is missing. The displayName is set at the end.

```mermaid
flowchart LR
A[Two points] --> B[Midpoint]
A --> C[Dotted line]
B --> D[At symbol]
B --> E[Optional label]
```

## How the crate uses it
Lines: 71-71
The atoms index re-exports it and the AVL entry exports it publicly. Larger diagram molecules use it to join entity and trait drawings. It is stateless and draws only SVG.
