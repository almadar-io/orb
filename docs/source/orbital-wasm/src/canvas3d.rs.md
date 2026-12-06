## What this file is for
Lines: 1-23
This module gives a browser page a 3D canvas on top of the orbital-canvas crate. The page hands over its canvas element and each 3D render node. orbital-canvas maps the node, draws it and answers pointer input on the GPU device that the page's GpuHost shares. This file is the thin wasm-bindgen layer that exposes that to JavaScript.

It imports the Released type from the web3d module and everything from wasm_bindgen prelude. The struct Canvas3D has one private field, inner, which holds the WebCanvas3D from orbital-canvas. The attribute wasm_bindgen on the struct makes it a JavaScript class that owns Rust data.

Two private helper functions follow. button maps a numeric browser button code to the Button enum with a match: one is the middle button, two is secondary, and the wildcard arm is primary. A match must cover every value, and the underscore arm covers the rest. point parses a JSON string into an array of three floats with serde_json and converts a parse failure to a JsError with a message naming which input failed. map_err turns one error type into another.

## Construction and rendering
Lines: 24-64
The impl block is also marked with wasm_bindgen, so each public method is exported. create is an async function that opens or joins the shared device and makes a surface on the canvas, and returns a Result with JsError as the error type. JsError is how Rust errors become thrown JavaScript exceptions.

set_scene, exported as setScene through the js_name attribute, takes the node and the theme as JSON strings. It parses both into serde_json values. A null theme gives the default SceneTheme, and any other value is converted by from_canvas_theme. The match shows how an enum value is destructured and a catch-all binding reuses the name. Then it calls the inner set_scene. resize, set_reduced_motion and render pass through. frame advances the canvas clock with the page time and epoch time and returns whether the frame changed.

```mermaid
sequenceDiagram
Page->>Canvas3D: create canvas
Page->>Canvas3D: setScene node and theme
Page->>Canvas3D: frame now and epoch
Canvas3D->>Page: changed flag
```

## Pointer, camera and results
Lines: 65-127
pointer_down, pointer_move, pointer_leave and wheel forward input to the inner canvas, converting the button code first. pointer_up returns a JSON string describing what the release did. The inner call returns an Option of Released. A match on it builds a different serde_json object for a picked unit, a picked tile, a selection, a move or a shape click, and a null for nothing. The json macro builds JSON values inline, and to_string makes the final string.

webgpu tells whether the canvas uses the WebGL2 fallback. camera returns the camera as JSON, using map_or_else with a closure for the none case and unwrap_or_else for a failed serialization, both giving the text null. set_camera_position and look_at parse a three number array and return whether the camera moved. reset_camera restores the default. The crate root, defined elsewhere, exposes this module to the page code of the web renderer.
