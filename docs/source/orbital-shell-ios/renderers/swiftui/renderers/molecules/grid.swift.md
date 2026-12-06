## What this file is for
Lines: 1-18
This file renders the grid molecule, a layout that arranges children in a fixed number of columns. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

GridMoleculeView is a struct conforming to View, with props, onEvent and the theme. The private computed property columns turns the cols prop into an integer. A missing value gives one. A string gives one for none or the parsed integer. A number is floored at one with max. Otherwise a dictionary is treated as responsive breakpoints, using base, then sm, then md, with the optional chaining operator.

```mermaid
flowchart LR
A[cols prop] --> B[String]
A --> C[Number]
A --> D[Breakpoint dict]
B --> E[Column count]
```

## The body
Lines: 19-28
The body reads a gap name, then derives the column spacing from colGap or the gap, resolved by AtomKit.space against the theme. AtomGridLayout, a custom layout defined elsewhere, takes a fixed column count and the spacing, and holds AtomChildren, which renders the child nodes.

The vertical padding corrects the difference between the row gap and the column gap, since the layout has one spacing value. The grid stretches to the full width.

## The public renderer
Lines: 30-37
GridRenderer is the ViewBuilder entry returning AnyView. It takes props, an unused modifier and an escaping onEvent. The renderer registry elsewhere in the shell calls it for the grid pattern.

```mermaid
sequenceDiagram
participant R as GridRenderer
participant G as AtomGridLayout
participant C as AtomChildren
R->>G: columns and spacing
G->>C: children
```
