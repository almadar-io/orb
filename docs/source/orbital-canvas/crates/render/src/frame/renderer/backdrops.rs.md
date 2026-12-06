## What this file is for
Lines: 1-12

This is a child module of the frame renderer. It handles backdrop blurs: what lies behind a shape, blurred and tinted, under it. It starts with use super::star, which imports everything the parent module has in scope, so it shares the parent's types such as SharedDeviceRenderer, DrawCommand and Draw without repeating imports.

BackdropDraw is a struct marked pub(super), visible only to the parent module. It holds a BackdropJob from the backdrop module, a pipeline key, and two bind groups for the shape's draws.

## Resolving a backdrop shape
Lines: 13-78

backdrop_draw is a method in an impl block of SharedDeviceRenderer, which the parent defines. Splitting one type's impl across files is allowed inside a crate and keeps each file focused. The method takes the shape, the SdfBackdrop settings, the packet and the LayerSet, and returns Option of Draw.

It uses let else to require an Sdf command, then SdfInstance::from_command with the question mark operator, which returns None early. It computes a device pixel scale, asks backdrop::region for the box, builds a pipeline key from the optional material WGSL, and lazily creates the BlurPass and SdfPass with get_or_insert_with, which fills an Option field the first time. If the material fails to compile it logs through tracing error and returns None. The result is a boxed BackdropDraw wrapped in Draw::Backdrop, with the sigma being the blur times one half times the scale.

```mermaid
flowchart LR
A[Sdf command] --> B[region]
B --> C[SdfPass]
C --> D[BackdropJob]
D --> E[Draw Backdrop]
```

## Encoding the three draws
Lines: 80-123

encode_backdrop records the GPU work. Three let else guards return quietly when the blur pass, the SDF pass or the pipelines are missing. It runs blur.encode with a local kept vector and hands each buffer to self.keep so it lives until submit. Then it opens one render pass over the frame texture with load op Load and draws six vertices three times with the cut, add and fill pipelines: clear the frame under the shape, add the blur, and paint the shape. Iterating an array of pipeline references shows a for loop over a fixed array by value.

The parent module, defined elsewhere, collects Draw::Backdrop values and calls encode_backdrop for each while painting a frame.
