## What this file is for
Lines: 1-3
This is the test module for the environment generator, attached to environment/mod.rs through a cfg(test) module declaration. It starts by importing a half-float readback helper from the mipmap module's test support and then pulls in everything from the parent module with a glob use of super, which gives a child module access to the private items of its parent.

Because the tests live in a child module, they can call private functions such as lods, blur_pass, blur_viewport and the constants without those being public. That is the usual Rust way to unit test internals.

## A CPU model of the cube mapping
Lines: 4-72
Four helper functions re-implement, in plain Rust, the cube-to-atlas lookup the shader performs. cube_uv_face picks which of six faces a direction points at by comparing absolute components, using nested if expressions that return a float face index. cube_uv_face_uv uses a match on the face number to compute the in-face coordinates and then remaps them from minus one to one into zero to one.

output_direction is the inverse: given a face and a coordinate pair it returns a direction vector, again through a match with a wildcard arm for the last face. atlas_texel combines them and applies the same offsets the atlas layout uses, giving an integer texel position for a direction and a blur level. It takes face as a mutable local and subtracts three for the lower row, which shows ordinary let mut shadowing of a copy.

These helpers let the later tests read the generated texture at a meaningful direction instead of at a raw pixel.

```mermaid
flowchart LR
A[Direction] --> B[cube_uv_face]
A --> C[cube_uv_face_uv]
B --> D[atlas_texel]
C --> D
D --> E[Atlas pixel]
```

## Pure tests of the math
Lines: 73-127
The first test checks that for every face and several coordinates, mapping to a direction and back recovers the same face and coordinates within a small tolerance. The assert_eq and assert macros take a message with format arguments that print when the assertion fails.

The second test, the lod ladder, checks lods against hard-coded size and sigma lists and checks blur_viewport rectangles. It ends with a const block containing an assert, a compile-time check that fails the build if the atlas dimensions change.

The third test checks that blur_pass yields normalized Gaussian weights. The scene blur must take all twenty taps, its sum counting the off-center weights twice must be one, and the widest blur must use eight taps normalized only over the taps the loop reads. None of these need a GPU.

## GPU tests that skip without a device
Lines: 128-171
The helper generate asks crate::device::shared_device for a device and returns an Option. The question-mark operator on a Result converted by ok() makes the function return None early when no GPU adapter exists. It encodes the room, reads back the atlas as half-float RGBA values, and returns them.

The helper texel reads one value out of that vector. The test the_room_has_its_ceiling_light_overhead_and_a_dim_floor uses a let-else statement: if generate returns None the test simply returns, so machines without a GPU pass silently. Otherwise it asserts the overhead panel is bright, the floor is dim, the most blurred level still favors the ceiling, and every texel is finite.

## Compiling the lit shader snippet
Lines: 172-242
The last test builds a tiny probe shader as a raw string literal and concatenates it after the lit shader source from the base crate. The probe draws two pixels, one for an upward normal and one for a downward normal, calling ibl_indirect from the real shader.

A validation error scope wraps module and pipeline creation, and pollster::block_on turns the async pop_error_scope future into a blocking call so the test can assert that no error occurred. This is a small example of async code driven from synchronous code.

```mermaid
sequenceDiagram
participant T as Test
participant D as Device
participant G as GPU
T->>D: build probe pipeline
T->>G: draw two pixels
G-->>T: readback colors
T->>T: up brighter than down
```

## Reading the probe back and how the crate uses it
Lines: 243-293
The probe renders into a two-by-one texture, reads it back, and asserts that the upward result is brighter than the downward one and that the floor still receives some light. It finishes by building a placeholder environment and checking its format matches the layout, a control for the no-environment path.

Nothing outside the crate calls this file, since it is compiled only for tests. It guards the contract that environment/mod.rs documents: the lod ladder and viewport numbers match three.js, the blur weights are valid, and the IBL snippet compiles beside the prelude and lit shaders. The readback helpers come from the mipmap module, and the device comes from the crate's shared device module, both defined elsewhere.
