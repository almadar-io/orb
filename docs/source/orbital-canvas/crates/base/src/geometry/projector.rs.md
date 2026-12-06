## What this file is for
Lines: 1-66
This file is the 2D projector of the canvas base crate. It turns logical scene coordinates, the grid cells a game or diagram author thinks in, into pixel positions for one of four projections: isometric, hex, flat or free. The doc comment says it is an exact port of a TypeScript projector in the web UI package, so the native host and the web host agree on every pixel. Drawables never know which projection is active: they hand a scene position to the projector and get pixels back.

The three public constants at the top, TILE_WIDTH, FLOOR_HEIGHT and DIAMOND_TOP_Y, are the canonical tile measurements. A pub const is a value fixed at compile time and inlined wherever it is used, so there is no runtime cost and no way to mutate it.

Projection is a plain enum with four variants. It derives Debug, Copy, Clone, PartialEq and Eq, so it can be copied freely and compared with equality. Its parse function matches on a string slice and returns Option<Projection>. Returning an Option instead of a default is a deliberate choice: the comment says falling back to Free for unknown text would be a heuristic, so the caller must handle None. A match on string literals with or-patterns lets both iso and isometric name the same variant.

ScenePos is a small Copy struct holding x and y as f32, with Default derived. Anchor is a second enum, TopLeft, Ground or Center, with its own parse function of the same shape.

```mermaid
flowchart LR
A[Projection] --> B[Projector]
C[ScenePos] --> B
D[Anchor] --> B
B --> E[Pixels]
```

## The Projector struct and its constructors
Lines: 68-120
Projector is a struct of public fields: the tile width, floor height and diamond top offset already multiplied by scale, the scale itself, a horizontal base offset, the layout, a square_grid flag, and an optional PlotAxes. Option here expresses that a projector is either a tile grid or a world-axis plot, never half of each.

PlotAxes is a Copy struct of four floats that maps world x and y to canvas pixels, with y pointing up, which is why a later formula subtracts.

The constructor new takes a scale, an offset and a layout. For the Free layout it sets tile width and floor height to one and the diamond offset to zero, so one cell is one pixel. The square_grid flag is computed with the matches! macro, which expands to a match returning a bool. The second constructor, plot, builds a Flat projector from axes, with tile width equal to the horizontal scale.

## Projecting, anchoring and cell shapes
Lines: 122-188
The project method borrows self immutably and returns a tuple of two f32. It first checks the plot option with if let, and if axes are present returns the linear plot mapping. Otherwise it matches on the layout. Free returns the position unchanged. Flat multiplies by the tile width. Hex shifts odd rows by half a tile, using the cast of y to i64 and a bit mask to test odd or even, and spaces rows at three quarters of the floor height. Isometric uses the classic diamond formula: x minus y drives the horizontal axis and x plus y drives the vertical one.

The anchor_point method calls project and then adjusts based on the Anchor. Early returns keep the TopLeft case trivial. Ground and Center use the tile width for square grids and the diamond top plus half the floor height for iso and hex.

The cell_path method returns a fixed-size array of four points. Using an array type with a length in the signature tells the compiler the result always has exactly four corners, with no heap allocation. Square grids give a rectangle and the others give a diamond.

```mermaid
flowchart LR
A[project] --> B[anchor_point]
A --> C[cell_path]
D[plot axes] --> A
E[layout match] --> A
```

## Unproject and the tests
Lines: 190-318
The unproject method inverts project at the pixel level and returns the nearest integer cell as a tuple of i32. Each layout has its own inverse. Free just rounds. Flat divides by the tile width. Hex first recovers the row, then removes the odd-row shift before recovering the column. Isometric solves the two linear equations for tile x and tile y. The doc comment warns that a pointer position must first have the camera transform undone by the canvas host. Casting a float to i32 with as saturates, so out of range values do not panic.

The tests module is gated with cfg(test), so it is compiled only when running tests. It uses use super::* to bring the parent items into scope. A small helper, close, asserts that two floats differ by less than an epsilon, which is the right way to compare floats. The tests pin the iso, flat and hex results against hand computed numbers, check that a Free cell is one pixel while a Flat cell stays a scaled tile, check the diamond anchor and the diamond path, and finally loop over all four layouts to prove that project followed by unproject returns the original cell. That loop uses assert_eq on tuples and a format string with the layout, which works because Projection derives Debug.

The file does not show which other modules call the projector. The crate root declares it as the projector module, so the rest of the canvas base crate and its hosts reach it through that flat path, and the doc comments name the canvas host as the place that inverts the camera before calling unproject.
