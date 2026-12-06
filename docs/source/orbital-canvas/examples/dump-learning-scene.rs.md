## What this example is for
Lines: 1-10
This Cargo example renders a learning-canvas scene to a PNG. The input is a props JSON file with a type field, and the output goes through the same mapper and renderer the native shells use. It sits beside dump-canvas-packet in the examples folder of orbital-canvas and is run by hand with the usage line in its header.

## Reading the arguments
Lines: 11-30
main takes the command line with args().skip(1), skipping the program name, and reads values in order. The scene path is required and expect panics with a message if it is missing. Output path, width, height, density and color scheme are optional: Option::map_or supplies a default (390 by 300 logical pixels, density 3, light scheme) or parses the given text with parse, which infers f32 from the annotated binding.

The JSON is parsed into a serde_json Value, and IndexMut assignment sets node colorScheme to the chosen string. map_scene then maps the node with Some of the viewport size and returns a scene with a packet and hit regions. The example prints the packet size, command count and number of hit regions.

```mermaid
flowchart LR
A[scene json] --> B[colorScheme]
B --> C[map_scene]
C --> D[packet]
C --> E[hits]
```

## Rendering and saving
Lines: 32-67
The GPU setup is the headless one used by the other example: an Instance, a high performance adapter, a device and queue, each awaited with pollster::block_on, then a SharedDeviceRenderer built from Arc handles. The pixel size is the logical size times density, cast to u32.

A texture with render and copy usage is created at that size, the packet is drawn into it, and copy_texture_to_rgba reads it back using a command encoder. image::save_buffer writes the PNG. Every fallible step uses expect, which is fine for a developer tool.

```mermaid
sequenceDiagram
participant M as main
participant R as SharedDeviceRenderer
participant I as image
M->>R: render_packet_to_texture
M->>R: copy_texture_to_rgba
R-->>M: rgba bytes
M->>I: save_buffer
```

## How the crate uses this file
Lines: 67-67
Nothing calls it. It checks that the scene mapper and renderer produce the same pixels offline that the shells show, so a scene bug can be seen without a window.
