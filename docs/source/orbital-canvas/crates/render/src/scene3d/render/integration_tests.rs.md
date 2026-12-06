## What this file is for
Lines: 1-95
This file holds integration tests for the 3D renderer that render small scenes to a sixty-four pixel target and read pixels back. It is a child module of render/mod.rs, declared there under cfg(test), and it imports Renderer3D through the parent with a super path, plus glam's Mat4 and the scene model and geometry from the base crate.

A set of helpers builds scenes. renderer returns an Option of Renderer3D, using the question-mark operator on a Result converted with ok, so a machine with no GPU adapter yields None and the tests quietly skip. scene builds a Scene3D around a list of meshes with a fixed camera looking at the origin. instance wraps a mesh, a transform and a material in a MeshInstance.

draw is the workhorse. It creates an sRGB target texture, wraps the render in a validation error scope, encodes the scene, reads pixels back with the crate's copy_texture_to_rgba, and asserts that the scope saw no GPU errors, using pollster::block_on to wait on the async scope. pixel and luma then read one pixel and sum its color channels.

```mermaid
flowchart LR
A[renderer] --> B[draw]
C[scene] --> B
D[instance] --> C
B --> E[pixel and luma]
```

## Environment and glow tests
Lines: 96-203
The room environment test renders a shiny metal sphere with no direct lights. With the room environment on, the center pixel must be bright, and without it must be near black, a control. The corner pixel must stay black because environments light materials, not the background. The struct update syntax with the dot-dot clone of a scene builds the lit variant from the dark one.

A second test uses a Basic material, which three does not light from the environment, and asserts the pixel is the same with and without the environment, comparing two arrays with assert_eq.

The glow test builds a flat green square with a glow sigma, behind a white square, and checks a pixel just outside the white square is green with glow and black without. It also checks that far pixels are black and that the center pixel is the same, so the shape draws over its own glow. A closure named flat builds materials with a given color, showing how closures capture nothing yet shorten setup.

## Post effects tests
Lines: 204-300
glowing_square builds a plane with an emissive standard material. The bloom test builds the bloomed variant with PostSettings and asserts a pixel outside the square is lit only when bloom is on, and that the square itself stays saturated.

The vignette test renders a gray basic plane with ACES tone mapping requested. With a vignette the corner must be darker than the center and the center must keep the untoned value, because a scene with post never tone maps. Without a composer, ACES applies and lifts the value. A final control builds post settings with no effect and asserts the output equals the non-post image, since three mounts no composer then. The range checks with contains on an inclusive range keep the tolerance readable.

## Transmission and textures
Lines: 301-443
The pane function builds a green physical plane with a given transmission and side in front of a white wall. The transmission test checks that with transmission one the wall shows through tinted green, with transmission zero it is hidden, that pixels beside the pane are untouched white, and that a double-sided pane still transmits. Destructuring an array of four bytes into named parts reads each channel.

register_png builds a checkerboard image with RgbaImage::from_fn, encodes it as PNG into a byte vector through a Cursor, and registers it in the paint crate's asset registry under a URL. The mip test registers an eight by four image and a one by one image, asks the renderer for linear and nearest maps, and checks level counts of four, one and one using the test-only map_levels method.

The mapped plane test shows mipmapping: a 256 pixel checker seen over about nineteen pixels averages to mid gray with linear mips, but nearest sampling picks a single texel and lands on an extreme value.

## Shader materials
Lines: 444-564
A comment explains why multisampled targets must only be render attachments, a WebGL2 restriction. The helper shaded builds a Material of the Shader kind with a WGSL source, a pair of four-float parameters and a blend mode. PAINT_A is a constant WGSL string defining the shade function.

The tests check that a shader material colors its surface with its own WGSL, that two shader materials each run their own code and appear on the left and right of the frame, and that a shader can read the clock and the local position on the mesh, by rendering at two times. An additive material adds to what is behind it, giving magenta, while an opaque one covers it, a control.

The last test in this group calls check_surface from the base crate's shaders module without a GPU: a shader without a shade function is refused and one with a wrong return type is also refused. The is_err_and method on Result checks the error contents in one expression.

## Targets and how the crate uses them
Lines: 565-600
The multisample test draws a sphere and then inspects the renderer's private targets field, which is reachable because this module is a child of the render module. It asserts the sample count is four and the usage of color and depth is only RENDER_ATTACHMENT, with a loop over name and view pairs. A final control checks the shadow map is a single sample texture with texture binding usage.

These tests belong to the render module only. Nothing else in the crate imports them; they guard the behaviors described in render/mod.rs. The scene model, geometry and shaders are defined in the base crate.
