## What this file is for
Lines: 1-27
This is the unit test module of the C API, declared in the c_api module file under cfg(test). It starts with use super::star, so it can call the private helpers set_last_error, get_last_error and guarded as well as the extern "C" entry points. Each function marked with the test attribute runs as its own test.

The first tests cover the thread-local last error. One checks that an empty message reads back as an empty string. The next checks that a stored message is returned unchanged, and that the test resets it so it does not leak into other tests on the same thread. The third calls orbital_canvas_last_error through an unsafe block, reads the returned C string with CStr::from_ptr, and frees it with orbital_canvas_free_string. Calling an unsafe function needs an unsafe block, which is how the language marks the places where the compiler cannot check pointer validity.

## SVG, data URL and asset tests
Lines: 29-148
svg_raster is a test helper that builds a CString key, declares out variables, and calls orbital_canvas_svg_rasterize. When it succeeds the helper copies the pixels with from_raw_parts and to_vec, then frees the raw buffer with orbital_canvas_free_rgba, which shows the allocate-forget-free contract from the C API. The test then checks a ten by five blue rect at scale 2 gives a 20 by 10 image with a blue first pixel.

decode wraps orbital_canvas_decode_data_url and frees both the bytes and the mime string. The test checks percent-encoded, base64 and empty payloads, and that a malformed URL returns None with an error message containing no comma. asset_is_svg is tested against a declared type first and then the path extension, with the content type passed as a null pointer when None. svg_size checks that 12.5 rounds up to 13 and that plain text is refused, and a non-SVG rasterize attempt records a not parsable error.

```mermaid
flowchart LR
A[svg_raster] --> B[orbital_canvas_svg_rasterize]
B --> C[copy pixels]
C --> D[orbital_canvas_free_rgba]
E[decode] --> F[decode_data_url]
F --> G[free_string]
```

## Scenes through the C ABI
Lines: 150-242
headless builds a Canvas with new_headless and turns it into a raw pointer with Box::into_raw, as init does. The first test sets a canvas scene with one red rect and asserts that the stored packet has two draw commands, a clear and a quad.

headed_scene builds a scene with format!, doubling the braces to escape them. The float test shows that a heading level written as 2.0 is accepted because whole floats are read as ints (EXEC-EVAL-11), with a control scene using 2.5 that is rejected with a message naming semantic.level. A similar test shows that fps 30.0 in a packet is stored as 30.

The rejection test sends invalid JSON, a 3D scene with an unknown camera mode, and null pointers in either position. It asserts the return value is zero, the last error names the problem, and the packet stays unset.

## Taps, drags and scene size
Lines: 244-329
learning_scene is a learning-canvas with an interactive circle and a TAP_SHAPE event. Helpers take_events and input wrap the unsafe calls and parse the JSON result with from_json_str.

The tap test sets a scale of 3, resizes to 900 by 600 physical pixels, and sends a touch-down and a touch-up one point apart in logical points. It expects exactly one TAP_SHAPE event with the shape id, type and index, and then that taking again returns an empty array, so taking drains the queue. A second test checks that a drag, a miss and a stray touch-up emit nothing. The scene_size test checks the authored size of 300 by 200 and refuses bad JSON, a 3D scene and a null argument.

```mermaid
sequenceDiagram
participant T as test
participant C as c_api
T->>C: set_scale and resize
T->>C: set_scene
T->>C: touch-down and touch-up
T->>C: take_events
C-->>T: TAP_SHAPE event
```

## Rendering, panics and fonts
Lines: 331-461
render_scene_rgba is tested with an early return when no GPU adapter exists, as long as the call said why. When it works it checks the buffer length, a pixel on the circle's ring at double radius, and white ground elsewhere, using a closure at that slices a pixel out of the buffer.

The guarded tests are the main safety proof. A closure that panics with a str message returns the fallback of minus one and records the text with the entry name. A panic with a formatted String payload takes the other downcast branch, and a normal call returns its value and leaves the error alone. The font test takes a test lock on the font generation, rejects an unknown script, and accepts an Ethiopic face from an embedded font using include_bytes. asset_generation and take_missing_scripts are checked to match the asset cache and to be valid JSON arrays.

## Viewport, density and layout
Lines: 463-657
scene_cstring is a one-rect scene. The tests check that the packet takes the surface size and follows resize, that a viewport equal to the default size gives the same packet as none, and that density 3 with a tripled physical size gives the same logical layout as density 1, compared as JSON Values from to_value. Setting the scale after the scene relays it out and resize keeps the scale. Bad scales, zero, negative, NaN and infinity, return zero and keep the previous one, tested in a loop over an array.

drawn_bounds unions the points of Poly, Quad and Sprite commands, using an or-pattern that binds rect from two different variants. board_scene builds a grid of cells with flat_map and format!, and assert_board_centred checks the board is centered within a tolerance at 1x and 3x for isometric and flat projections, with and without fit.

## Resize after submit, clock and how the crate uses this file
Lines: 659-730
The first of the last tests checks that a fitted board stays inside the viewport and recenters after a resize. The next one shows that submitting a raw packet drops the scene, so a later resize does not overwrite it with a remapped one.

The final test confirms the null safety of set_clock, set_epoch_clock, set_motion and wants_frames, then drives a real renderer with an svg-pulse scene. It checks that the pulse wants frames, that reduced motion stops the animation, that a NaN clock is ignored, and that the epoch values are stored. It frees the renderer with Box::from_raw. These tests read fields like host.packet that are pub(crate), which is why they live inside the crate.
