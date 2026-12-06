## What this file is for
Lines: 1-8

This small child module of the frame renderer draws a Blurred or Shadow run as its own layer. The CPU rasterizes only the unblurred coverage, and the backdrop blur pass blurs it on the GPU, once per cached layer. It imports the parent's names with use super::star and adds one method to SharedDeviceRenderer, which is defined in the parent.

## Making a blurred layer
Lines: 9-81

blurred_layer returns Option of GpuSprite. It first asks the paint crate's rasterize_blur_input for the coverage and a sigma, using the question mark operator to give up when the command is not a blur. It uploads the pixels as a source texture, and defines a closure named target that creates a render texture of the layer size, which shows a closure capturing device, size and format.

The scratch texture is reused across calls. take on an Option moves the held texture out, and a match with a guard keeps it when the size matches, destroys it and makes a new one when it differs, or makes one when nothing is held. It then builds a BackdropJob with the straight_output flag, a full box region and no tint, encodes the two blur passes, submits the encoder, and keeps the uniform buffers. The source is destroyed, the scratch is put back, and the output becomes a sprite through sprite_from_texture. Code under cfg test counts layers for tests.

```mermaid
flowchart LR
A[rasterize input] --> B[source texture]
B --> C[BackdropJob]
C --> D[blur encode]
D --> E[GpuSprite]
```

## How the renderer uses it
Lines: 83-88

gpu_blurred_layer_count exists only in test builds. The renderer, defined elsewhere, calls blurred_layer when it meets a Blurred or Shadow command and caches the returned sprite, so the blur runs once per layer.
