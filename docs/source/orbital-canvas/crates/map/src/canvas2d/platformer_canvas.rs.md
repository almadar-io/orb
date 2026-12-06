## What this file is for
Lines: 1-14

This is the mapper for the platformer-canvas pattern. Like the other mappers in the canvas2d module, it turns a props JSON value into a GameRenderPacket, the display list that a host paints. It has one public function, from_props, and two private helpers that read values from the props.

It reads canvasWidth, canvasHeight and worldWidth, with defaults of 800, 480 and the canvas width. The display list starts with a Clear command in sky blue. The imports bring in DrawCommand, GameRenderPacket, Rect and Vec2 from orbital_canvas_base::packet.

## Ground and platforms
Lines: 15-40

The ground is a green Quad that fills the bottom quarter of the canvas, from three quarters of the height down to the bottom edge. Its rectangle is derived from the canvas size, so it scales with the props.

Platforms come from the platforms prop. The code uses if let with a pattern that only matches a JSON Array, so a missing or wrongly typed prop is skipped without an error. It then iterates with iter().take(32), which limits the loop to the first thirty-two platforms, and pushes one brown Quad for each, with x, y, width and height defaulting through get_f32. The cap is a limit in this mapper, and this file does not say why that number was chosen.

## The player and the world indicator
Lines: 41-98

The player is read from the player prop as an optional object. The chained calls and_then, get and as_f64 with unwrap_or give each of x, y, width and height a default when the player or the field is absent. The default player stands in the middle horizontally, just above the ground, and is 24 by 32. The casts between f64 and f32 are explicit, because JSON numbers are f64 and the packet uses f32. The player is a blue quad.

When the world is wider than the canvas, the mapper adds two commands. A yellow Line near the bottom has a length scaled by the ratio of canvas width to world width, and a Text command shows the label viewport and the two widths using format! with a no-decimal precision. The Text variant lists its fields in full, including an empty color_runs vector and a Sans font family taken from TextFamily.

```mermaid
flowchart LR
A[Clear sky] --> B[Ground quad]
B --> C[Platform quads]
C --> D[Player quad]
D --> E[World line and text]
```

## The packet and helpers
Lines: 99-129

The function finishes by building the GameRenderPacket. The pattern name is platformer-canvas, the size is the canvas size, and the tick and draw event names come from the tickEvent and drawEvent props through get_string, which returns an Option of an owned String. The packet has no camera and no animations, and ..Default::default() fills the other fields by struct update syntax.

get_f32 and get_string are private helpers that chain Option combinators. Each returns a default or None instead of an error, which is why from_props returns a packet directly rather than a Result.

```mermaid
sequenceDiagram
participant H as Host
participant M as from_props
H->>M: props JSON
M->>M: build commands
M->>H: GameRenderPacket
```

The rest of the crate uses it as the mapper for the platformer-canvas pattern; where it is registered is defined elsewhere.
