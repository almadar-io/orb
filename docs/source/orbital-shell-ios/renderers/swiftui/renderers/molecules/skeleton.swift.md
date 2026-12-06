## What this file is for
Lines: 1-35
This file renders skeleton placeholders, the grey shapes shown while content loads. It belongs to the iOS shell's SwiftUI renderers in the molecules tier. Other molecules call SkeletonRenderer when their isLoading prop is true.

SkeletonMoleculeView is a struct conforming to View. Besides props and onEvent it reads the theme and the accessibilityReduceMotion setting from the environment, and keeps a State boolean named dim.

The body asks resolve for an optional view. With if let it draws the node only when one exists. It stretches the node, sets its opacity to 0.45 when dim is true and one otherwise, and on appear starts a pulse. The guard skips the animation when the person has asked for reduced motion. Otherwise withAnimation runs an ease in and out curve that repeats forever and reverses, using a duration from the theme's motion tokens. The element is hidden from its children for accessibility, labeled Loading, and marked as updating frequently.

The resolve function reads an optional spec. Without a spec it draws one shape from the variant, rows, columns and fields props. A spec equal to the string none returns nil, so nothing is drawn. Otherwise the spec goes to node.

```mermaid
flowchart LR
A[Props] --> B[resolve]
B --> C[No spec shape]
B --> D[None]
B --> E[Spec node]
```

## Spec nodes and bar helpers
Lines: 37-61
The node function accepts three spec forms. A plain string is a variant name. A dictionary with a stack array draws a vertical stack of nested specs by calling node recursively. Anything else is a dictionary with an optional shape key, from which the variant and counts are read. Returning AnyView lets each branch return a different view type.

Three small helpers support the shapes. unit multiplies the base spacing by a count, so all sizes scale with the theme. bar draws a muted rounded rectangle of a given width and height, with a pill or interactive corner radius option, and fills the width when no width is given. The generic frame function takes a ViewBuilder closure and wraps rows in a clipped, bordered container.

## The shape switch
Lines: 63-166
The shape function switches on the variant name. Header draws two text bars and two button bars in a flow layout. Table draws a header row on the table header color and a number of rows, each with a number of column bars, using the rows and columns props with defaults of five and four. List draws rows with a circle, two bars and a pill. Grid draws a number of cards in an AtomGridLayout. Stats draws small stat tiles. Detail combines a title row, three large blocks, a grid of label and value bars and some text lines. Form draws a title, a number of field placeholders and two button bars. Card draws the card view, and the default draws lines of text.

The ForEach loops use half open ranges and the underscore pattern when the index is not needed. Counts go through max to avoid negative ranges.

```mermaid
stateDiagram-v2
[*] --> Text
Text --> Table : table
Text --> List : list
Text --> Grid : grid
Text --> Form : form
Text --> Detail : detail
```

## Card and lines
Lines: 168-204
The card property draws a circle avatar with two bars, two body bars and two pills, padded and outlined. The lines function draws a number of bars, with the last one shorter. SkeletonRenderer, at the end, is the ViewBuilder entry returning AnyView. Many renderers in this folder call it for their loading state, using AtomKit.skeletonProps, defined elsewhere, to build the props.

```mermaid
sequenceDiagram
participant M as Other molecule
participant S as SkeletonRenderer
participant V as SkeletonMoleculeView
M->>S: skeleton props
S->>V: props
V->>V: pulse opacity
```
