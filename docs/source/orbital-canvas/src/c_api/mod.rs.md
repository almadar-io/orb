## What this file is for
Lines: 1-43
This file is the C ABI of orbital-canvas, used by the Android JNI and iOS Swift shells. Each entry point is an extern "C" function with a no_mangle attribute, so the linker keeps its plain name. A host holds an opaque pointer to a Canvas, which is created by init and freed by destroy.

Errors cannot cross a C boundary as Result values, so the file keeps a thread_local LAST_ERROR, a RefCell of String, which set_last_error and get_last_error write and read. read_scene is a generic function with a DeserializeOwned bound that parses JSON text into any type and turns floats that are exactly integers back into ints through exact_ints, which the comment ties to rule EXEC-EVAL-11.

guarded is the key helper. It runs a closure inside catch_unwind wrapped in AssertUnwindSafe, because a panic that unwinds across a C boundary is undefined behavior. On a panic it downcasts the payload to a str or String, logs it with tracing and stores the message, then returns the fallback value. Downcasting is how a Box of Any recovers its real type.

```mermaid
flowchart LR
A[entry point] --> B[guarded]
B --> C[body]
B -->|panic| D[set_last_error]
D --> E[fallback value]
```

## Creating and destroying a renderer
Lines: 45-146
orbital_canvas_init is unsafe extern "C" and takes a raw surface pointer, a size and a base URL. Its doc has a Safety section that states what the caller must guarantee. A null surface gives a headless Canvas, and cfg blocks select the Android or iOS initializer or the headless fallback on desktop. Success returns Box::into_raw of the Canvas, which moves ownership to the foreign caller as a raw pointer. Failure returns a null pointer and stores a message.

orbital_canvas_destroy turns the pointer back into a Box with Box::from_raw and lets it drop. orbital_canvas_submit parses a GameRenderPacket from JSON, logging and returning on bad UTF-8 or JSON, and calls submit through a dereferenced raw pointer. CStr::from_ptr wraps a C string without copying.

## Scene, size, clock and motion
Lines: 148-310
orbital_canvas_set_scene parses a node and calls set_scene on the Canvas, returning 1 on success and 0 on any failure, with the reason in the last error. render and resize call the Canvas methods and record an error if they fail. set_scale, set_clock, set_epoch_clock and set_motion check their arguments, ignoring non-finite values, and then call the SceneHost methods through Deref. wants_frames returns the boolean as c_int with c_int::from, so the host can stop its frame loop when the scene is static.

All these functions follow one shape: a null check, then guarded, then a match that maps Result to an integer. The Safety doc on each says the pointer must be valid.

## Input, events and view commands
Lines: 312-453
orbital_canvas_input converts the event type and an optional key into strs and calls input. scene_size writes a scene's size through two out pointers, which is the C way to return two values. take_events drains scene events into a JSON array string built with json! and returns it with CString::into_raw, so the caller must free it with orbital_canvas_free_string. A string containing an interior zero byte would make CString::new fail, and that case returns null.

zoom forwards a pinch and view_command forwards a zoom-in, zoom-out or reset string, using to_string_lossy to accept any bytes.

```mermaid
sequenceDiagram
participant H as shell
participant C as c_api
participant K as Canvas
H->>C: orbital_canvas_input
C->>K: input
H->>C: orbital_canvas_take_events
C->>K: take_scene_events
C-->>H: JSON string
```

## Assets, fonts and rendering to pixels
Lines: 455-635
asset_generation is a safe extern "C" function, because it takes no pointers, and returns a counter that moves when an asset finishes loading. take_missing_scripts returns the scripts that painted text needed and no font covers, and add_font registers a font from raw bytes: std::slice::from_raw_parts builds a slice from a pointer and length in an unsafe block, then to_vec copies it. last_error returns the stored message as a new C string.

render_to_rgba renders the current packet into a pixel buffer and hands the buffer over by turning it into a boxed slice, writing its address and length to out pointers and calling std::mem::forget so Rust does not free it. render_scene_rgba does the whole job in one call for hosts without a GPU surface: it builds a headless Canvas, sets scale, viewport and scene, waits for assets with settle_assets, and renders one frame.

```mermaid
stateDiagram-v2
[*] --> Created : init
Created --> SceneSet : set_scene
SceneSet --> Rendered : render
Rendered --> Rendered : render again
Rendered --> Destroyed : destroy
Destroyed --> [*]
```

## Data URLs, SVG and freeing
Lines: 637-830
decode_data_url decodes a data URL through asset::decode_data_url and writes bytes and an optional mime string to out pointers. asset_is_svg uses AssetKind::classify and compares with PartialEq. svg_size and svg_rasterize call the svg module, which is defined elsewhere, to get an intrinsic size or a straight-alpha RGBA raster, the raster size being clamped to a maximum.

orbital_canvas_free_rgba rebuilds a Box from a slice pointer with slice_from_raw_parts_mut and drops it, which is the matching free for the forget calls. free_string does the same with CString::from_raw. Ownership crosses the boundary in both directions this way: allocate in Rust, forget, and rebuild in Rust to free.

A tests module is declared at the end under cfg(test). The Android and iOS shells and the native tests call these functions, and the Canvas type they operate on comes from the host module.
