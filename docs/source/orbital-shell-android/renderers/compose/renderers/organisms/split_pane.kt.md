## What this file is for
Lines: 1-35
This file defines SplitPaneRenderer, an organism-tier Compose renderer that places two panes side by side or stacked, with an optional draggable handle between them. It has the usual props, Modifier and onEvent signature. The imports include draggable, rememberDraggableState and Orientation from the foundation gestures package.

It reads the direction, the initial ratio, whether the split is resizable and the geometry thickness for the handle. The ratio is remember state keyed on the initial value, so a new prop value resets it. The left and right nodes are read from props; they are JSON descriptions rendered later by AlmadarNode.

## Measuring and dragging
Lines: 36-43
AlmadarBoxWithConstraints gives access to maxWidth and maxHeight. The total length is the width for a horizontal split and the height otherwise, and totalPx converts it to pixels with LocalDensity. weighted is true when the split is horizontal or the height is bounded, since weights need a bounded size. The minimum ratio is the minSize prop divided by the total, as a percentage.

rememberDraggableState takes a lambda that receives each drag delta in pixels. It adds the delta as a percent of the total to the ratio and clamps the result between the minimum and its mirror with coerceIn, so neither pane can shrink below the minimum.

```mermaid
flowchart LR
A[drag delta] --> B[percent of total]
B --> C[ratio]
D[minSize] --> C
```

## Handle and panes
Lines: 44-57
handle is a composable lambda that draws nothing unless resizable. It is a Box with the draggable modifier set to horizontal or vertical orientation, padded around a thin line in the border colour. first and second are composable lambdas that take a Modifier and draw the left or right node with AlmadarNode.

## Layout choices
Lines: 58-79
The share is the ratio clamped to stay strictly between zero and one hundred. Three layouts follow. When not weighted, the panes stack in a Column with no weights. When horizontal, a Row gives the first pane the share as a weight, the second the remainder, and the handle sits between them. Otherwise a Column does the same vertically. The ratio is local state; no event is sent when it changes.

```mermaid
sequenceDiagram
User->>Handle: drag
Handle->>Ratio: update clamped value
Ratio->>Panes: new weights
```

The shell resolves this renderer by pattern name. AlmadarNode and AlmadarBoxWithConstraints are defined elsewhere in the package.
