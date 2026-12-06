## What this example is for
Lines: 1-14
This is a Cargo example of the orbital-canvas crate, not part of the library. It takes a .orb fixture, finds its canvas or canvas-2d pattern, maps it to the same display list the native shells paint, draws it on a GPU device with no window, and saves a PNG. The doc comment says why: it is a deterministic visual proof, with no compositor and no timing involved.

The imports pull the mapper game_canvas_2d, the packet type DrawCommand, and the renderer pieces SharedDeviceRenderer and copy_texture_to_rgba from the crate's own public modules, which shows that an example links against the crate like any outside user would.

## Finding the canvas node
Lines: 15-45
find_canvas walks a serde_json Value depth first. A Value is an enum (object, array, string and so on), and the function uses if let with as_object and as_array to look at the two container cases. When an object has a type field equal to canvas or canvas-2d, the matches! macro succeeds and the node is cloned and returned. Otherwise it recurses through the object's values or the array's items and returns Option, so None means no canvas was found.

sprite_count borrows a GameRenderPacket and counts the draw commands that are the Sprite variant. It uses an iterator chain, filter then count, and matches! with a pattern that ignores the variant's fields with two dots.

```mermaid
flowchart LR
A[find_canvas] --> B[Value tree]
B -->|match| C[canvas props]
B -->|no match| D[None]
E[sprite_count] --> F[draw commands]
```

## Mapping until the sprites settle
Lines: 47-108
main first installs a tracing subscriber whose filter comes from the environment and falls back to the almadar game_renderer target at info level. It then reads the fixture path from the command line, parses the file with from_json_str from orbital_core_base, and calls expect on every step, since an example may simply panic on bad input.

Mapping is repeated in a loop. The first call to from_props schedules asset fetches, so the loop sleeps 60 milliseconds, maps again, and stops when the sprite count stops changing or a five second deadline passes. Instant and Duration from std::time carry the deadline. The result is printed, and each Sprite command is destructured in an if let with named fields and a rest pattern, printing source and destination rectangles. The first Poly command is found with iter().find and printed too.

```mermaid
sequenceDiagram
participant M as main
participant G as game_canvas_2d
participant A as assets
M->>G: from_props
G->>A: schedule fetches
M->>G: from_props again
G-->>M: stable packet
```

## Waiting for textures
Lines: 110-133
A packet can name sprite sheets that only start downloading when the renderer uploads them. This loop counts the sprite textures for which asset_bytes returns None and sleeps 50 milliseconds until none are pending or ten seconds pass. filter_map turns each command into an optional texture name, and a closure keeps only the missing ones. If any never arrive, the example prints a warning and goes on.

## Headless GPU render and PNG
Lines: 135-199
The rest sets up wgpu without a surface. It creates an Instance for all backends, asks for a high performance adapter, and requests a device and queue. pollster::block_on turns these async calls into plain blocking calls. The device and queue are wrapped in Arc so SharedDeviceRenderer::new can own shared handles.

A target texture is created at the packet's size, at least one pixel, with RENDER_ATTACHMENT and COPY_SRC usage so it can be drawn into and read back. render_packet_to_texture draws the packet and returns a bool. copy_texture_to_rgba reads the pixels with a command encoder, and image::save_buffer writes the PNG.

```mermaid
flowchart LR
A[Instance] --> B[Adapter]
B --> C[Device and Queue]
C --> D[SharedDeviceRenderer]
D --> E[Target texture]
E --> F[PNG]
```

## How the crate uses this file
Lines: 199-199
Nothing in the crate uses it. Cargo builds it only on request with the usage line in the header. It exercises the public surface of the mappers, packet, asset and renderer modules, the same path the dioxus-native paint source takes, so it doubles as a smoke test for them. The learning scene example is its sibling for scene props.
