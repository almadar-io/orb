## What this file is for
Lines: 1-11
This file renders the split molecule, a two pane layout with a ratio, which stacks vertically on small screens. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

SplitMoleculeView is a struct conforming to View with props, onEvent, the theme and the horizontalSizeClass environment value, which says whether the width is compact.

## The body
Lines: 12-32
The body takes at most two children with prefix(2), and reverses them when the reverse prop is true. It reads the weights from the ratio string, the gap from a spacing token and the alignment name. The stack flag is true when stackOnMobile is on, which is the default, and the size class is compact.

When stacking, the two children go into a VStack, each stretched to full width. Otherwise an AtomRatioLayout, a custom layout defined elsewhere, takes the weights, the spacing, a vertical alignment that is center, bottom or top, and a stretch flag that is true for the default stretch alignment. The children are drawn by RenderChild, defined elsewhere, which turns a node back into a view.

```mermaid
flowchart LR
A[Children prefix 2] --> B[Reverse option]
B --> C[Compact]
B --> D[Regular]
C --> E[VStack]
D --> F[AtomRatioLayout]
```

## Parsing the ratio
Lines: 34-40
The private weights function splits the ratio on a colon and converts each part to a Double with compactMap, which drops parts that fail to parse. If the result does not have exactly two parts, it uses one to one. When reversed, the pair is reversed as well, so the weights follow the children's visual order. The function returns CGFloat values, the type the layout expects.

## The public renderer
Lines: 42-49
SplitRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it for the split pattern.

```mermaid
sequenceDiagram
participant S as SplitRenderer
participant V as Split view
participant L as AtomRatioLayout
S->>V: props
V->>L: weights and spacing
L->>V: two panes
```
