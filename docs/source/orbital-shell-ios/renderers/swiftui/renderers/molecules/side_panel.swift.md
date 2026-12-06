## What this file is for
Lines: 1-10
This file renders the side panel molecule, a titled panel with a close button that appears only when open. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

SidePanelMoleculeView is a struct conforming to View with props, onEvent and the theme from the environment.

## The body
Lines: 11-44
The body reads the close event name, which comes from closeEvent or the older onClose prop, and whether the position is right. Nothing is drawn unless isOpen is true.

When open, a VStack holds a header row, a divider and the content. The header has an h6 title that fills the width and a ghost close button with an x icon. The button's action is the event name or a local marker when none is set, and its closure sends the close event only if it is non empty. The content is the AtomChildren padded and stretched.

The panel then gets a surface image, a card background and a backdrop, both with zero corner radius, and an overlay along one edge. The overlay is a heavy border strip placed on the leading edge for a right side panel and on the trailing edge otherwise, which is the edge facing the main content. The panel is grouped for accessibility and labeled with the title.

```mermaid
flowchart LR
A[Title] --> B[Close button]
B --> C[Divider]
C --> D[Children]
D --> E[Edge border]
```

## The public renderer
Lines: 46-53
SidePanelRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Open : isOpen true
Open --> Hidden : isOpen false
```
