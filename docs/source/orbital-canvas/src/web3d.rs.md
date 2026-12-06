## What this file is for
Lines: 1-15
This module is the 3D canvas for a browser page, compiled only on wasm32. It renders a canvas node with mode 3d into an HTML canvas element, on the device slot it shares with the gpu answerer, so a scene and the program's GPU work see the same buffers. A page without WebGPU gets a WebGL2 device of its own, where scenes draw but GPU drawables are refused.

The imports bring in the scene mapper and its SceneTheme, and the Button, Pick, Scene3D and Scene3DView types from the crate's scene3d module. The Opened struct is pub(crate), visible only inside this crate, and bundles a surface with a static lifetime, the adapter, the device and queue in Arc, and a webgpu flag.

## Opening a surface
Lines: 17-119
Three async functions open a canvas. open_webgpu awaits the shared device, and returns an error tuple with the error text and the canvas itself on failure, so the caller gets the canvas back and can try again. The let else form checks that the shared device was registered with its instance and adapter. It creates a surface from SurfaceTarget::Canvas and returns an Opened with webgpu true.

open_webgl2 creates a wgpu Instance restricted to the GL backend, creates a surface, requests a high performance adapter that is compatible with the surface, and then requests a device with downlevel WebGL2 default limits raised to the adapter's resolution. Each failure is mapped with map_err into a message naming both the WebGPU error and the WebGL2 failure.

open_canvas is the entry that ties them together. It reads the canvas size, tries WebGPU with a match and falls back to WebGL2 on Err. It then asks the surface for its capabilities and takes the first format, failing with a message if there is none. The alpha mode is premultiplied for WebGPU or when offered, since a WebGPU canvas always composites premultiplied and a transparent scene must show the page behind it. It builds a SurfaceConfiguration with Fifo presenting and configures the surface.

```mermaid
flowchart LR
  A[open_canvas] --> B[open_webgpu]
  B -->|error| C[open_webgl2]
  B --> D[Opened]
  C --> D
  D --> E[configure surface]
```

## The WebCanvas3D struct
Lines: 121-153
WebCanvas3D holds the surface, configuration, device, a SharedDeviceRenderer, a Scene3DView, the CSS size, the webgpu flag, an optional node with its theme, optional canvas props, and the clock fields origin_ms, elapsed_ms, last_ms and epoch_ms. Option marks values that do not exist until the first frame or the first scene. It also keeps reduced_motion and the hover position.

The Released enum says what a pointer release did, for the host to emit. Its variants are Pick, Select with an optional id, Move with named fields id, x and y, and Shape holding a JSON value. Enum variants can carry different data, and the caller matches on them.

## Constructing and mapping scenes
Lines: 155-267
new opens the canvas, builds a Scene3DView and sizes it. The learning method matches the node's type string against physics-canvas, biology-canvas and chemistry-canvas using is_some_and and a pattern with alternatives.

set_scene stores a clone of the node and theme, computes the props unless the node is a learning canvas, sets the view's edit mode from the props, then calls remap. remap maps the stored node into a Scene3D: learning canvases use learning_scene3d, others use scene_from_canvas_node_with_preview with the elapsed time, but only after the first frame and when motion is allowed. The if expression is chained with map_err to turn mapper errors into strings. It then sets follow data, the ground extent when the scene picks the ground, and the scene. The ground_events helper reads tileClickEvent or unitClickEvent from the node, because the comment says three only mounts the ground plane when the canvas declares a tile or unit click.

## Resize, overlays and render
Lines: 269-367
resize clamps the CSS size to at least one, resizes the view, sets the buffer size to the CSS size times the pixel ratio and configures the surface. set_reduced_motion records the preference in the host and the view.

overlays returns a Vec of DrawCommand for what three's host draws over the scene: a minimap, coordinate labels and tile info, or for a learning canvas its 2D layer. It returns early for missing node or props, builds colours from the theme, and extends the output vector from the mappers, in the order coordinates, minimap, tile info.

render builds a packet: the let else pattern returns early without a scene or camera. It clones the scene with the view's camera using struct update syntax, creates a Scene3D draw command with the scene in a Box, appends overlays, and fills a GameRenderPacket with the rest from Default. It gets the surface texture, renders to it, presents, and then reads take_scene3d_error to report a failure to draw the scene as an Err.

```mermaid
flowchart LR
  A[set_scene] --> B[remap]
  B --> C[Scene3DView]
  C --> D[render]
  D --> E[GameRenderPacket]
  D --> F[overlays]
```

## Clock, pointer and camera
Lines: 369-459
frame updates the canvas clock. get_or_insert sets the origin on the first call, dt is computed from the last time with map_or, and elapsed is the time since origin. When the scene is animated and motion is allowed, it remaps, then returns whether the view advanced or the scene is animated. The comment says three's R3F clock starts at the first frame.

pointer_down forwards the id, position, button and a touch flag. pointer_move records hover, compares the view's preview before and after, and remaps when a drag moved its preview. pointer_up releases the pointer, and remaps when no preview remains. It then translates the view's Release into this file's Released. A pick of a unit on a learning canvas becomes a Shape payload from learning_click_payload; other picks, selects and moves map one to one. A match with guards and nested patterns does that work.

pointer_leave clears hover. The last methods forward wheel, camera reads, set_camera_position, look_at and reset_camera to the view.

```mermaid
sequenceDiagram
  Page->>WebCanvas3D: pointer_up
  WebCanvas3D->>Scene3DView: pointer_release
  Scene3DView->>WebCanvas3D: Release
  WebCanvas3D->>Page: Released
```

## How the crate uses it
Lines: 460-460
open_canvas is pub(crate) so web2d reuses it for the same WebGPU then WebGL2 fallback. WebCanvas3D is public for the browser wrapper, which is not shown in this file.
