## What this file is for
Lines: 1-27
This file builds a Projector for the 2D canvas host. The header says it relies on the pure math in the isometric file, the one source of the iso, hex and flat transforms, and that it owns every projection formula so the drawable primitives stay projection-agnostic. It imports ScenePos, PainterPoint, the contract types, and TILE_WIDTH, DIAMOND_TOP_Y, isoToScreen and TileLayout from the isometric file.

Projection2D is a union of TileLayout and the literal free. Projector2DOptions has an optional tileWidth, a required baseOffsetX that centers the grid, the layout, and an optional diamond top override. The comments explain that the projector works in tile space and the host camera zoom is the only on-screen scaler.

## Metrics
Lines: 28-41
create2DProjector destructures the options. For the free layout the cell metrics collapse to one, so sprite width and height are literal pixels, which is the world-pixel-direct mode. Grid layouts use the native tile width, with a floor height of half that for the two to one diamond. The diamond top offset scales with tile width, from a constant measured on a 256 pixel block. squareGrid is true for flat and free layouts. These are const bindings, immutable once set.

## The three functions
Lines: 42-76
project is a closure returning the identity for free and calling isoToScreen otherwise. anchorPoint starts from the projected top-left and returns it for top-left, otherwise finds the horizontal center. For ground it uses a point near the bottom of a square cell or the middle of the diamond floor, and for center the visual middle. cellPath returns four points: a rectangle for square grids, or a diamond for iso and hex layouts. Local arrow functions close over the metrics, so they carry no explicit state object.

```mermaid
flowchart LR
A[Projector2DOptions] --> B[create2DProjector]
B --> C[project]
B --> D[anchorPoint]
B --> E[cellPath]
```

## Result
Lines: 77-78
The object literal uses shorthand properties and satisfies the Projector interface from the contract file. worldPixelDirect is true only for free. Hosts in the drawable folder, defined elsewhere, create one projector per board and pass it in the draw context.
