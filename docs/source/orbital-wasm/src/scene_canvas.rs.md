## What this file is for
Lines: 1-60
This module gives a browser page a 2D scene canvas on top of the orbital-canvas crate. The page hands over its canvas element and any canvas-style render node, such as a learning instrument, a diagram or a 2D game canvas. orbital-canvas maps the node, lays it out, draws it and runs its own clock and input handling. This file is the thin wasm-bindgen layer that exposes that to JavaScript.

The struct SceneCanvas has one private field, inner, which holds the WebSceneCanvas from orbital-canvas. The wasm_bindgen attribute on the struct makes it a JavaScript class that owns Rust data. The create function is async and returns a Result whose error type is JsError, which wasm-bindgen turns into a thrown JavaScript exception. map_err converts the plain string error of the inner canvas into a JsError. setScene takes the render node as a JSON string, and resize takes CSS sizes and a pixel ratio. The js_name attribute gives a method its camel case name in JavaScript. setMotion turns animation on or off, and frame advances the scene clock with the page time and the page epoch and returns true while the page should keep drawing.

```mermaid
sequenceDiagram
Page->>SceneCanvas: create canvas
Page->>SceneCanvas: setScene node
Page->>SceneCanvas: frame now epoch
SceneCanvas->>Page: keep drawing
```

## Input and accessibility
Lines: 61-137
render draws the current frame. input takes a pointer event kind and a position in CSS pixels, and inputPointer does the same for one of several pointers, so a second finger reaches the region that holds capture. wheel and zoom pass wheel and pinch input and return a boolean that tells the page whether the scene took the event, so the page knows when to scroll instead. doubleTap, textInput and keyInput forward text and keys to a named target. takeEvents returns the events that input queued as a JSON string, and semanticTree returns the accessibility tree as JSON with rects in CSS pixels. accessAction runs focus, activate, increment or decrement on a target and turns any other string into an error. webgpu tells whether the canvas uses WebGPU.

```mermaid
flowchart LR
A[Page input] --> B[SceneCanvas]
B --> C[WebSceneCanvas]
C --> D[takeEvents]
D --> E[Page]
```

## Contrast audit and the rest of the crate
Lines: 138-151
The contrast audit checks that texts meet WCAG 2.2 AA contrast against the pixels painted behind them. contrastAudit and contrastAuditAll both call the private audit function with a job taken from the canvas now, so the audit runs later without holding the canvas and frames keep drawing while it reads pixels back. audit is a plain function that takes an Option of ContrastJob and returns a JavaScript Promise using future_to_promise over an async block. A match on the option gives the text of an empty array when nothing was drawn, and otherwise it runs the job, wraps the JSON in a JsValue and converts errors with into.

The crate root declares this module only for wasm32 builds, and the page code of the web renderer uses the class. It sits beside Canvas3D, which does the same job for 3D nodes.
