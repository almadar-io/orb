## What this file is for
Lines: 1-48
This file holds pure functions and constants for 2:1 diamond isometric coordinates. The header says it has no React dependencies and can be used anywhere. The drawable projector in the drawable folder builds on it, and the comments elsewhere call it the one source of the iso, hex and flat transforms.

TILE_WIDTH is 256 pixels, TILE_HEIGHT is 512, and FLOOR_HEIGHT is 128. DIAMOND_TOP_Y is 374, and its long comment explains that it was measured: the diamond in the tile sprite begins at row 374, not at the 384 the code once assumed, because the side walls take ten extra pixels. The comment says to use it for highlights, unit ground points, features and hit-testing, while FLOOR_HEIGHT stays 128 for the spacing formula. FEATURE_COLORS maps feature types to fallback colors, as a Record from string to string.

## Default palettes
Lines: 49-137
A banner comment explains that these constants were once baked and duplicated inside the Canvas2D component. They are now the single source of default colors, so the decomposed canvas stays dumb: every color can be overridden per item by descriptor data or a theme computed in .lolo, and the values equal the earlier inline literals so a board with no overrides looks the same. The constants cover terrain, team, shadow, highlight, selection ring, grid stroke, background, minimap and label colors, and a side-scroller palette. Each carries a comment with the old line numbers in Canvas2D. The keyed ones use a default key as the fallback entry, an explicit and data-based contract.

## Layout and the forward projection
Lines: 138-211
TileLayout is a union of isometric, hex and flat, with a long comment giving the formulas and constants for each. isoToScreen takes a tile x and y, a cell width, a horizontal offset and a layout, defaulting to isometric. It returns an object with x and y. The floor height is half the cell width. Hex layouts shift odd rows right by half a cell, using the bitwise and with one to test odd rows, and use a vertical stride of three quarters of the row height. Flat layouts use equal pitch on both axes. The isometric case uses the difference and the sum of the coordinates.

## Inverse projection
Lines: 212-254
screenToIso inverts the forward formulas and snaps to the nearest integer tile. The hex case rounds the row first and then the column, undoing the odd row shift. The flat case divides. The isometric case solves two linear equations for the tile coordinates and rounds both. The comment says the cell width must match the forward projection's width times zoom so the inverse is consistent.

```mermaid
flowchart LR
A[tile x and y] -->|isoToScreen| B[screen x and y]
B -->|screenToIso| C[snapped tile]
D[TileLayout] --> A
D --> B
```

The projector file and the game shared barrel import from this module.
