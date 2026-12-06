## What this file is for
Lines: 1-6
This small module is the mapper for the isometric-canvas pattern. It takes the props a pattern was given, as a serde_json Value, and turns them into a GameRenderPacket, the display list that the canvas renderers paint. It sits in the canvas2d folder of the map crate, next to the mappers for the other canvas patterns.

The packet types, DrawCommand, GameRenderPacket, Rect, Tile and Vec2, are imported from orbital_canvas_base::packet. They are defined there, not in this file.

```mermaid
flowchart LR
A[props Value] --> B[from_props]
B --> C[GameRenderPacket]
```

## Reading the props and building tiles
Lines: 7-51
The public function from_props reads width, height, tileWidth and tileHeight through the private helper get_f32, each with a default. It then starts the draw list with a Clear command.

Tiles come from the optional tiles array. Pattern matching with if let on serde_json::Value::Array and a tuple of two Options keeps only entries that have both a row and a col, and take(128) caps the count. Each accepted entry becomes a Tile whose kind defaults to grass. If no tile survived, a nested loop builds a default grid of 6 rows by 10 columns. Otherwise the row and column counts are the largest values plus one. The if else is an expression, so it returns the pair rows and cols in both branches.

## Projection and drawing
Lines: 52-135
Each tile is projected to the isometric plane with the usual formula: x depends on column minus row, y on column plus row, scaled by half the tile size. A match on the kind string picks a color array, with a wildcard arm for grass. Each tile is pushed as a Quad command with a Rect two units smaller than the tile so a gap shows between tiles.

After the tiles come a Text command with the grid size, built with format!, yellow Quad dots for up to 32 units, and, when isLoading is true, a half transparent overlay and a Loading label. The Text commands fill every field by hand and use Default::default for the alignment.

```mermaid
flowchart LR
A[Clear] --> B[Tile quads]
B --> C[Size label]
C --> D[Unit dots]
D --> E[Loading overlay]
```

## The packet and the helpers
Lines: 136-166
The function ends by returning a GameRenderPacket with the pattern name, the size, the draw commands and the optional tickEvent and drawEvent strings. The struct update syntax with dot dot Default::default fills every field not named. This keeps the mapper working when the packet gains fields.

The two helpers at the bottom are private. get_f32 chains get, and_then, map and unwrap_or over Option to read a number with a default. get_string does the same and returns an Option of String, using to_string to copy the borrowed text into an owned value.

The module is called by the canvas2d dispatch code, which lives elsewhere in the crate and is not shown in this file.
