## What this file is for
Lines: 1-12

This is the mapper for the mini-map pattern. A mapper in the map crate takes the JSON props of a UI pattern and returns a GameRenderPacket, a display list that a canvas host can paint. This one is the smallest kind: it has a single public function, from_props, and no error type, because every prop has a default.

The file imports DrawCommand, GameRenderPacket and Rect from orbital_canvas_base::packet. The function reads one prop, size, defaulting to 120.0, and starts the display list with a Clear command filled with a dark green colour written as four floats for red, green, blue and alpha.

## The viewport marker and hero dot
Lines: 13-63

The viewport marker is a hollow square in the middle of the map. The display list has no stroke-rectangle command here, so the code pushes four thin DrawCommand::Quad values, each a Rect with a position and size. The marker is forty percent of the map size and the lines are two pixels thick. The top and left edges start at the marker origin, and the bottom and right edges are offset so they end flush with the square.

After the marker comes the hero dot, an eight pixel yellow quad centred in the map. Each command is a struct-like enum variant, and Rust enums let one Vec hold every kind of draw command. The vector is built with vec! and grown with push, which takes ownership of each new value.

```mermaid
flowchart LR
A[Clear] --> B[Four marker quads]
B --> C[Hero dot quad]
C --> D[Packet]
```

## The packet and the helper
Lines: 64-87

The function ends by building a GameRenderPacket with the pattern name mini-map, the width and height both set to size, the draw commands, and empty or None values for the camera, events, fps and animations. The final line, ..Default::default(), is struct update syntax: every field not named takes its value from the type's Default implementation, so the code does not list fields it does not care about.

get_f32 is a private helper that reads a number from the props. It chains get, and_then with as_f64, map to cast to f32, and unwrap_or with the default. Each step returns an Option, so a missing key or a non-number quietly falls to the default.

```mermaid
sequenceDiagram
participant H as Host
participant M as from_props
participant G as get_f32
H->>M: props JSON
M->>G: size and default
G->>M: f32 value
M->>H: GameRenderPacket
```

How the crate uses it: the canvas2d module registers this function as the mapper for the mini-map pattern, so a host that renders that pattern calls from_props and paints the returned packet. That registration is defined elsewhere in the crate and is not shown in this file.
