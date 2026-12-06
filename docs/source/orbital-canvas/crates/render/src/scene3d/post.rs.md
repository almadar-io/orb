## What this file is for
Lines: 1-30
This module is the post-processing stack of the 3D renderer: bloom and vignette, drawn the way three.js draws them with its effect composer. The long header spells out what three does while a composer is mounted. The scene is drawn into a half-float target with no tone mapping and no sRGB encode, and a final effect pass writes to the canvas and encodes sRGB last. The Rust code reproduces that order.

The integration notes say that when bloom or vignette is set, the lit pass renders into the stack's scene target instead of the frame target, and then apply is called on the same encoder. When neither is set, no composer exists and this module is not used.

The constants fix the format HDR_FORMAT, the number of bloom LEVELS, a blur RADIUS, and slot numbers for the uniform buffer. Slots are derived from each other by const arithmetic, so the layout of the parameter buffer is computed at compile time.

## Effect settings
Lines: 31-85
Bloom and Vignette are plain Copy structs deriving Debug, Clone, Copy and PartialEq, holding the effect parameters. Each gets a manual impl of the Default trait, whose default method returns the values the 3D effects component uses. A trait impl written by hand is chosen over a derive when the defaults are not all zero.

Params is a repr(C) struct of two four-float arrays that derives bytemuck Pod and Zeroable, the shape of every uniform slot in this file.

The function bloom_level_sizes returns a vector of width and height pairs. It starts from the input size and halves it eight times with div_ceil, which rounds up, to match how JavaScript rounds in the library being copied.

```mermaid
flowchart LR
A[Bloom] --> D[Params]
B[Vignette] --> D
D --> E[Uniform slot]
C[bloom_level_sizes] --> F[Chain]
```

## The stack's data
Lines: 86-137
Level pairs a size with a texture view. Chain owns everything built for one input size: the luminance view, the down levels, the up views, and a bind group per down and up step. Keeping bind groups in the chain means they are built once per size and reused each frame.

PostStack is the public type. It holds an Arc of the device and queue, the target format, a bind group layout, four render pipelines for luminance, downsample, upsample and composite, a sampler, a params buffer with its stride, and two Option fields, chain and scene, for resources created on demand and replaced when the size changes.

The helper hdr_texture creates a half-float texture view and clamps the size to at least one, taking the size as a tuple pattern in the parameter list, which Rust allows because function parameters are patterns.

## Building the stack
Lines: 138-265
PostStack::new takes the device, the queue and the frame's target format. It compiles post.wgsl and builds one layout with two filterable textures, a sampler and a uniform buffer. A closure texture_entry removes the repetition of the two texture entries.

A second closure named pipeline builds a pipeline for a fragment entry point and a target format. It is called four times, and the composite pipeline alone targets the frame's format, because it also does the sRGB encode. The params buffer is sized for SLOTS values at an aligned stride.

The method scene_target returns the half-float view that the lit pass resolves into. It recreates the texture only when the size differs, comparing an Option of a tuple to Some of the size, and returns a clone of the view. Cloning a wgpu view is cheap because it is a reference-counted handle.

```mermaid
stateDiagram-v2
[*] --> Created : PostStack new
Created --> SceneReady : scene_target
SceneReady --> ChainReady : ensure_chain
ChainReady --> Applied : apply
```

## Chains, writes and apply
Lines: 266-412
The method group builds a bind group for two texture views and a slot, offsetting into the params buffer. The method ensure_chain returns early when the cached chain matches the size. Otherwise it builds the luminance view, the down levels by mapping sizes to Level values, the up views from a slice of all but the last down level, and the two bind group vectors through iterator chains with map and collect.

The method write sends one Params to a slot through queue.write_buffer. The method apply does the work in order. If bloom is set, it ensures the chain, writes the per-level texel sizes, and records passes through the free function run: luminance, then each downsample, then each upsample from the smallest level back up. It remembers the top up view.

Then it unwraps the optional settings with unwrap_or_default, which uses the Default impls above, writes the composite slot with flags for whether each effect is on and whether the shader must encode sRGB, and runs the composite pass into the target. The conversion of a bool to f32 by an integer cast is how flags reach the shader.

## The run helper and the tests
Lines: 413-655
The function run opens a render pass that clears the target, sets the pipeline and bind group, and draws a fullscreen triangle with three vertices. Every step in the stack uses it.

The tests module checks bloom level sizes at two resolutions, including the rounding of 1080 height. It defines oetf and hermite helper functions that mirror the shader math in plain Rust. The helper post takes a closure bound by impl Fn, fills an HDR texture from it, runs the stack and reads an eight-bit result, returning an Option so tests skip when no device exists.

The tests check that with no effect the pass only encodes sRGB, in either an sRGB or a linear target. They check that bloom spreads light above the threshold, with controls for no bloom and for a threshold above the light, and that glow falls with distance. They check that the vignette darkens corners by the library's curve and keeps the center.

The render module in the same folder owns the PostStack, calls scene_target for the lit pass and apply at the end of a frame. The shader file and the texture readback helper are defined elsewhere.
