## What this file is for
Lines: 1-11
This file decides the camera an AVL graph opens with. The header explains the rule: fitting the whole graph is right while its chips stay readable. A graph too large for that opens at the smallest readable scale, framed on its start, and the viewer pans or zooms out.

LEGIBLE_FIT_ZOOM is an exported constant of 0.4, the smallest scale an automatic fit may settle at, since below it a chip's label cannot be read. Three small interfaces describe the data: FitBounds with x, y, width and height of the graph, FitFrame with the width and height of the view, and FitViewport with x, y and zoom. There are no imports.

## The function
Lines: 13-28
legibleFitViewport takes bounds, a frame and a padding fraction, and returns a viewport or null. It returns null at once when any size is zero or negative, so a degenerate input gives no opinion. It computes the whole-fit scale as the smaller of the two ratios, frame width over the padded graph width and frame height over the padded graph height. If that scale is at least the legible zoom, it returns null, meaning the caller may fit the whole graph.

Otherwise the zoom is fixed at the legible value. An inner arrow function named along computes the offset on one axis. It scales the graph size, computes the inset as half of the padding share of the room, and compares. If the scaled graph plus two insets fits in the room, it centres it, with the offset of the room minus the scaled size over two, minus the start times the zoom. If it overflows, it starts at the graph's start edge, inset by the padding. The function returns x and y from along for each axis, so an axis the graph fits on is centred and an axis it overflows starts at the beginning.

```mermaid
flowchart LR
A[bounds and frame] --> B[whole fit scale]
B -->|at least 0.4| C[null]
B -->|below 0.4| D[viewport at 0.4]
```

## How the crate uses it
Lines: 28-28
The AVL canvas calls this on load to choose the first viewport; a null answer means it uses its normal fit. The canvas component is defined elsewhere.
