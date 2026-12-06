## What this file is for
Lines: 1-61
This is the browser mount surface for the native Blitz render path. The doc comment explains it: the same Dioxus virtual DOM and App component as the desktop shell, but painted by Blitz into a vello scene shown on a canvas element. Nothing is inserted into the page DOM except that canvas. Because the upstream winit event loop is desktop only, the file replicates about 200 lines of it: it builds the DioxusDocument, a sink for head elements, a wgpu surface started with spawn_local because blocking on a promise would deadlock, a requestAnimationFrame loop, and mouse input through web-sys listeners. Keyboard and input methods are left for later. The JS API is a WebHandle with start, send_event, snapshot, current_state and destroy.

The first line is an inner cfg attribute that compiles the whole file only for wasm32 with the native feature. The imports come from anyrender, blitz, dioxus, vello, wasm_bindgen, web_sys and wgpu_context. NS is a const log namespace, and LOG_INIT is a static std::sync::Once, a guard that lets code run exactly once.

## Logging into the browser console
Lines: 63-159
ConsoleSubscriber is a unit struct that implements tracing::Subscriber, the trait that receives tracing spans and events. It enables everything, gives every span the same id, ignores span records, and in event it drops debug and trace events from noisy layout crates listed in QUIET_TARGETS, then formats the fields with a FieldVisitor and forwards the text to the log facade at the matching level. FieldVisitor implements the tracing Visit trait to write fields into a String, using the Write trait with the write! macro.

FilteringLogger implements log::Log. enabled lets everything at info or above through, and for lower levels rejects the quiet targets. log formats the record and calls the matching web_sys::console function, a match on the level. A static FILTERING_LOGGER is the one instance, which is allowed because the struct has no fields.

```mermaid
flowchart LR
A[tracing event] --> B[ConsoleSubscriber]
B --> C[log facade]
C --> D[FilteringLogger]
D --> E[browser console]
```

## App state
Lines: 161-309
RendererState is an enum with four states. Pending means GPU acquisition is in flight. Active holds a SurfaceRenderer with a static lifetime, for the WebGPU path. Cpu holds a CPU renderer, a 2d canvas context and an RGBA buffer, for browsers without WebGPU. Failed means a failure was logged and frames only poll the VDOM. Listeners holds Closure values, which are Rust closures handed to JavaScript, and they are kept in a struct so they live as long as the app.

WasmApp holds the document, the scene, the renderer state, the canvas, the size in physical pixels, a scale, a dirty flag with a reasons bitmask, perf counters, an alive flag, and shared handles for head ops, listeners and the animation frame closure. Rc and RefCell give shared mutable ownership on one thread, which is the right tool on wasm. thread_local statics hold the single WASM_APP, a process wide GPU_CACHE, and a GPU_UNAVAILABLE flag, so later mounts skip a failed WebGPU attempt.

with_app runs a closure against the app, returning Option. dump_layout recursively writes each node's tag, class and final box into a String. A small module dirty holds bit constants, and dirty_reasons_str turns a bitmask into names joined by plus signs.

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Active : WebGPU ready
Pending --> Cpu : no WebGPU or timeout
Pending --> Failed : fallback failed
```

## Frame timing and the frame function
Lines: 311-514
perf_now reads the page's performance clock. FramePerf is a Default struct that sums and maxes five phase timings: head, poll, resolve, render and present. Associated consts name the phases, a spike threshold of 32 milliseconds and a report interval of 300 frames. record logs a spike with all phases at info level, with a comment that devtools extensions make warn costly, and logs an average every 300 frames.

frame is called once per animation frame and returns false when the app is destroyed. It drains head operations into the document, polls the document, marks dirty when animating, and returns early if nothing changed. It uses a let else with a pattern of two alternatives to skip painting while the renderer is Pending or Failed. Otherwise it resolves styles at the current time, dumps the layout once, and paints. On the Active path it paints into a vello scene, renders to the surface texture with area antialiasing, presents and resets the scene. On the Cpu path it fills the buffer white, renders into it and copies it to the canvas with put_image_data. Then it records the timings. schedule_frame requests the next animation frame with the stored closure.

## Input and resize
Lines: 516-719
mods_from builds keyboard modifiers from a MouseEvent with bit flags, and button_from maps the button number to a MouseEventButton enum. MouseKind is a small enum. mouse_closure returns a Closure that builds a Blitz mouse event from the offsets and button state, wraps it as a UiEvent by matching on the kind, gives it to handle_ui_event, logs hits for down and up events, and marks the app dirty. Closure::wrap boxes a Rust closure so JavaScript can call it. The app is moved into the closure as an Rc clone.

resize_closure recomputes the size from the canvas and the device pixel ratio, ignores unchanged sizes, resizes the canvas and the renderer, and marks the app dirty. CPU_DPR_CAP of 1.5 limits the backing store of the CPU path, as the comment says that larger buffers cannot hold 60 frames a second.

init_cpu_renderer creates a fresh canvas, because a canvas already used for WebGPU is locked to that context type. It sizes it, sets CSS properties, swaps it into the page, re-registers the mouse listeners, gets a 2d context with a chain of ok_or and dyn_into, and installs the Cpu state. Each failure is a short message string.

## The JS bridge begins
Lines: 721-900
js_err turns anything printable into a JsValue. element_by_id strips an optional hash and finds the host element. teardown marks the app dead and removes its canvas.

install_language is a wasm_bindgen function. It installs the language data, the pattern vocabulary, theme presets and operator table, before the first start, because a browser has no node_modules. WebHandle is a struct with a private unit field, exposed to JavaScript with the wasm_bindgen attribute. Its constructor installs a panic hook, and once only it sets the logger, reads a log parameter from the URL query string with iterator methods, sets the maximum level and installs the tracing subscriber. set_log_level changes the level at run time.

start begins here. It mounts the schema through shell::mount_core, finds the host element and the device pixel ratio, computes the physical size, creates a canvas with styles and appends it, and stores the CSS text in a thread local. It then builds the virtual DOM with App, provides the head sink as context, and builds a DioxusDocument with a viewport and the embedded fonts.

```mermaid
sequenceDiagram
participant J as JavaScript
participant W as WebHandle
participant S as shell
J->>W: start
W->>S: mount_core
W->>W: canvas and document
W->>W: WasmApp created
```

## Choosing a renderer
Lines: 901-1081
After the WasmApp is built, start decides how to paint. If an earlier mount proved WebGPU unusable it goes straight to the CPU renderer. Otherwise it builds a surface configuration and launches an async block with spawn_local. The block takes the shared GPU context out of GPU_CACHE, because a RefCell borrow cannot be held across an await, awaits create_surface, and then checks whether the watchdog already installed the CPU renderer, in which case it stores the cache back and returns. On success it reuses a cached vello renderer or builds one with area only antialiasing, which avoids compiling every pipeline variant. A failed vello build or a failed surface sets GPU_UNAVAILABLE and falls back to the CPU renderer.

A watchdog closure is scheduled with set_timeout for 8 seconds. If the state is still Pending, it falls back to the CPU renderer, so the user never sees a blank canvas. watchdog.forget gives the closure to JavaScript for good, which leaks it on purpose since a timer needs it alive.

## Listeners and the animation loop
Lines: 1083-1145
The mouse closures are created and attached to the canvas, and a resize closure is attached to the window. The animation frame loop uses a shared cell holding an optional closure. The closure calls frame and reschedules itself while the app lives. The listeners and the cell are then stored inside the app so they are dropped with it. WASM_APP replaces any previous app and tears down the old one. A final log line prints the canvas size, counts and the current state.

## Remaining JS API and use
Lines: 1147-1183
send_event drives one event through shell::drive_event, pokes a re-render and marks the app dirty. snapshot and current_state return the render state as JSON and the active state name. destroy takes the app out of the thread local, tears it down, unmounts the shell and logs. The TypeScript bridge that called this was archived, and the surface mirrors the desktop native module. The root App component, the head sink and the fonts used here are defined in app.rs and offscreen.rs.
