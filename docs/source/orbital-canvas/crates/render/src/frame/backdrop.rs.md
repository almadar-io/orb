## What this file is for
Lines: 1-9

This module implements the backdrop blur passes of the render crate's frame code, the effect behind a frosted glass panel. A frame that holds a backdrop shape is painted into an internal texture instead of the host's target, because a host target need not be readable. For each backdrop shape the frame is blurred horizontally, then vertically, and the shape adds the result under its coverage. At the end the internal frame is copied to the host target.

The file imports Rect from the base crate's packet module and the wgpu DeviceExt trait, which adds convenience methods such as create_buffer_init. It uses only render passes, so it also runs on WebGL2, which has no compute shaders.

## The shaders and the kernel math
Lines: 10-110

BLUR_SHADER and BLIT_SHADER are WGSL source held in raw string constants. Both draw one oversized triangle that covers the screen, so no vertex buffer is needed. The blur fragment function loops over taps on each side of the pixel, weights each sample by a Gaussian, and divides by the total weight. On the last pass it also saturates the colour by mixing with its luminance and applies a tint. The blit shader just reads one texel with textureLoad.

The function kernel turns a sigma and a reach into a tap count and a stride. When the radius exceeds MAX_TAPS the tap count is capped and the stride widens, so a very wide blur still spans the same distance with a bounded loop. This is a plain function returning a tuple, which is how Rust returns several values without a named type.

The function region computes the physical pixel box of a rotated rect. It returns Option of an array of four u32, so None means nothing is on the target. Returning Option instead of a sentinel value forces every caller to handle the empty case, and the compiler checks that it does.

```mermaid
flowchart LR
A[BLUR_SHADER] --> B[kernel]
B --> C[region]
D[BLIT_SHADER] --> E[BlurPass]
```

## Job and pool types
Lines: 112-178

BackdropJob is a plain struct of what one backdrop shape needs: the frame texture, two scratch textures a and b, the sigma, reach, saturate, an optional tint, the pixel region, and a straight_output flag. The fields are pub(crate), which makes them visible inside this crate only. The tint is an Option of an array, so no tint is a value the type can say.

LayerSet holds the three textures and derives Clone. A wgpu Texture is a cheap handle, so cloning shares the GPU resource instead of copying pixels. LayerPool derives Default and keeps at most one held set keyed by width, height and format. Its get method returns the held set when the key matches, else builds three textures with a local closure named make and stores the new set. The closure captures size and format from the surrounding function, which is how closures borrow their environment.

## The BlurPass pipeline and its passes
Lines: 180-439

BlurPass owns two render pipelines, their bind group layouts and a linear sampler. The free function fullscreen_pipeline builds a pipeline from WGSL, and texture_entry builds a layout entry for a texture binding. BlurPass::new assembles both pipelines.

blur_pass records one render pass. It packs the parameters into a twelve float array, uploads it with create_buffer_init and bytemuck::cast_slice, which reinterprets floats as bytes safely, and keeps the buffer alive in the kept vector the caller passes by mutable reference so it outlives the submit. A scissor rectangle limits the work to the needed pixels. The attribute allow clippy too_many_arguments acknowledges the long parameter list.

encode runs two passes: horizontal from frame into a over the rows the vertical pass will read, then vertical from a into b with the saturate and tint applied. blit copies the frame into the host target after clearing it.

```mermaid
sequenceDiagram
participant F as frame
participant A as texture a
participant B as texture b
participant T as host target
F->>A: horizontal blur
A->>B: vertical blur
F->>T: blit
```

## Tests and how the crate uses it
Lines: 441-494

Two unit tests check the pure functions. One confirms the kernel reaches three sigma and that a wide sigma strides instead of adding taps. The other confirms region pads, scales, clamps, returns None off target, and swaps its box for a quarter turn.

The renderer in the sibling renderer module, defined elsewhere, holds a LayerPool and a BlurPass, builds BackdropJob values for each backdrop shape, and calls encode and blit.
