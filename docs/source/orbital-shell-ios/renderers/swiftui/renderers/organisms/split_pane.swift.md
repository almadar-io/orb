## What this file is for
Lines: 1-9
This file draws the split pane organism for the iOS shell's SwiftUI renderers: two panes separated by a draggable handle, side by side or stacked. Instead of a stock container it defines its own Layout. The tier comment says organisms are List, Form or ScrollView fragments.

AtomSplitLayout conforms to the Layout protocol, which lets a type measure and place its children itself. It stores two immutable values: horizontal, the axis, and ratio, the share of the space given to the first pane.

## Measuring and placing
Lines: 10-33
sizeThatFits measures the three subviews with a proposal that leaves the main axis open. A horizontal layout is as wide as the proposal, or the summed widths, and as tall as the tallest child. A vertical layout is the mirror image. The max and reduce calls come from Swift's collection API, and the nil-coalescing operator supplies fallbacks. The cache parameter is an inout empty tuple, so no cache is kept.

placeSubviews first guards that there are exactly three subviews: first pane, handle and second pane. It measures the handle, computes the total extent and the handle thickness along the axis, gives the first pane the ratio of the remaining space, never below zero, and the second pane the rest. A horizontal split places the three views left to right and a vertical split top to bottom, each with a proposal of its exact size.

```mermaid
flowchart LR
A[First pane] --> B[Handle]
B --> C[Second pane]
```

## State and the drag gesture
Lines: 35-67
SplitPaneOrganismView is a View struct with props, onEvent and the theme from the environment. Three State values hold local data: share, the first pane's percent, extent, the measured size along the axis, and origin, an optional Double that remembers where a drag started. A custom init seeds share from the ratio prop, defaulting to 50.

bounded clamps a percentage. When the extent is unknown it clamps to zero through one hundred. Otherwise it converts the minSize prop, in points, to a percent of the extent and clamps between that floor and its complement, so neither pane gets smaller than the minimum.

The drag property returns some Gesture. A DragGesture with a minimum distance of zero in the global coordinate space updates share while dragging: it stores the starting share in origin on the first change, reads the translation along the axis, and sets share from the start value plus the travel as a percent. When the drag ends origin is cleared.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Dragging : drag changed
Dragging --> Dragging : update share
Dragging --> Idle : drag ended
```

## The body and the entry point
Lines: 69-102
body creates an AtomSplitLayout with the bounded share as the ratio. Its three children are the left slot drawn by AtomSlot and clipped, a Rectangle handle filled with the border colour, and the right slot. The handle gets padding and a content shape for an easier touch target, and the gesture modifier attaches the drag only when resizable is true, passing nil otherwise. It is hidden from accessibility. A background GeometryReader keeps extent up to date.

SplitPaneRenderer is a ViewBuilder function returning AnyView. The type-erased wrapper lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent.
