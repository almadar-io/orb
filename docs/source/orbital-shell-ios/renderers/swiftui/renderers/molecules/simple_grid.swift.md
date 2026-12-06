## What this file is for
Lines: 1-10
This file renders the simple grid molecule, an auto fitting grid of child nodes. It is part of the iOS shell's SwiftUI renderers in the molecules tier, the tier of token styled grouped containers.

SimpleGridMoleculeView is a struct conforming to View with props, onEvent and the theme read from the environment.

## The body
Lines: 11-27
The body reads the child nodes with props.children, a fixed column count from cols, and a minimum child width. The width comes from the minChildWidth prop, default 250, converted by AtomKit.length, a helper defined elsewhere that returns an optional number, so the nil coalescing operator supplies 250 if parsing fails.

AtomGridLayout, a custom layout defined elsewhere, receives a minimum width, a maximum column count from maxCols, the fixed column count and the spacing from the gap token. When a fixed column count is set, the minimum width becomes 140, so the layout can fit the requested number of columns. Without a fixed count, the layout fits as many columns as the minimum width allows, up to the maximum.

Each child is drawn by RenderChild, defined elsewhere, and given a frame that fills the cell width and aligns to the top left. A ForEach over the child indices builds the cells.

```mermaid
flowchart LR
A[cols and maxCols] --> C[AtomGridLayout]
B[minChildWidth and gap] --> C
D[Children] --> C
```

## The public renderer
Lines: 29-36
SimpleGridRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it for the simple grid pattern. A sibling renderer named grid, in another file, covers the case with explicit column counts.

```mermaid
sequenceDiagram
participant R as SimpleGridRenderer
participant V as SimpleGrid view
participant L as AtomGridLayout
R->>V: props
V->>L: columns and spacing
L->>V: cells
```
