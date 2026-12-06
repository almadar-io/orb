## What this file is for
Lines: 1-17
This module puts a scene canvas into a browser page. It is compiled only for wasm32, as the crate root gates it. The doc comment says orbital-canvas maps and draws any canvas style render node into an HTML canvas element, and that a SceneHost keeps layout, clock, taps, drags and pan or zoom exactly as native shells keep them. So the browser shell is a thin wrapper over the same host the native shells use.

The imports bring in open_canvas from the sibling web3d module, the host types AccessAction, KeyMods, SceneHost and SharedDeviceRenderer, and Arc. The WebSceneCanvas struct owns a wgpu surface with a static lifetime, a surface configuration, shared Arc handles to the device and queue, a renderer, a host and a flag that says whether WebGPU is in use. Arc is a reference counted pointer, which lets the struct and a later audit job share the device.

```mermaid
flowchart LR
  A[WebSceneCanvas] --> B[SceneHost]
  A --> C[SharedDeviceRenderer]
  A --> D[surface]
  A --> E[device and queue]
```

## Construction and scene updates
Lines: 19-52
The async new function takes an HtmlCanvasElement from web_sys, awaits open_canvas and builds the struct. It deliberately makes the host with SceneHost::new and no viewport, because the element's size before layout is only the browser default, and the comment says resize supplies the measured size. The error type is a plain String, built with map_err and to_string where needed.

The webgpu getter reports which backend was opened. set_scene hands a serde_json Value node to the host and converts its error to a string. set_scene_text takes the node as text, and the doc comment says a drawable whose text did not change since the last scene is not read again, which is the behaviour the host tests check.

## Resize, clock and render
Lines: 54-95
resize takes the CSS size and the device pixel ratio. It computes the surface size as the product, rounded and clamped to at least one, as a u32, configures the surface and tells the host through set_surface. The scene lays out in CSS pixels on a surface of that product.

set_motion forwards the reduced motion preference. frame takes a now value from performance.now and an epoch time, sets both clocks on the host, refreshes assets, and returns whether the host wants more frames, so the page only keeps its animation loop running while needed.

render asks the host for a frame packet. The let else syntax returns Ok early when there is none. Otherwise it gets the current surface texture, has the renderer draw the packet into it and presents the frame. Errors from the surface are mapped to strings.

```mermaid
sequenceDiagram
  Page->>WebSceneCanvas: frame now epoch
  WebSceneCanvas->>SceneHost: set_clock and refresh_assets
  Page->>WebSceneCanvas: render
  WebSceneCanvas->>SharedDeviceRenderer: render_packet_to_texture
```

## Input and accessibility
Lines: 97-194
The input method forwards a pointer event kind, position and button to the host. input_pointer adds a pointer id so several fingers reach the capturing region. wheel returns a bool telling the page whether the canvas takes the wheel, with a zoom flag for a pinch or a modifier wheel. zoom and double_tap are direct forwards.

semantic_tree returns the accessibility tree as JSON in reading order, with rects in CSS pixels. text_input forwards committed text or composition text for the focused field, and key_input builds a KeyMods struct from four booleans before forwarding a DOM key name. access_action matches a string against focus, activate, increment and decrement to produce an AccessAction enum, and returns Err for an unknown name, an example of turning stringly typed input from JavaScript into an enum at the boundary.

take_events drains the events the host queued and builds a JSON array of objects with event and payload using the json macro, with a delivered method producing the payload.

## The contrast audit job
Lines: 196-223
contrast_audit_job takes a snapshot of the drawn frame as a ContrastJob. The struct owns the probe, Arc clones of the device and queue and the size, so the canvas keeps drawing and stays borrowable while the audit awaits its readback. Cloning an Arc is cheap, and owning the data avoids a borrow that would last across an await.

The async run method consumes self. It builds a fresh SharedDeviceRenderer with Rgba8Unorm, renders the probe's packet to pixels, measures them and, unless all was requested, keeps only failing findings with retain and the fails method used as a function path. The result is serialized to a JSON string with serde_json.

```mermaid
flowchart LR
  A[contrast_audit_job] --> B[ContrastJob]
  B --> C[run]
  C --> D[render to rgba]
  D --> E[measure]
  E --> F[JSON findings]
```

## How the crate uses it
Lines: 223-223
This file is the entry point for 2D scene canvases in the browser build. It reuses open_canvas from web3d for device and surface setup, and the layout, input and accessibility rules live in SceneHost, defined in the host module. A JavaScript wrapper outside this file, not shown here, calls these methods.
