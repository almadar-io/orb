## What this file is for
Lines: 1-45
This file holds the scene pattern renderers for the native shell, the one that draws pages with the Blitz layout engine. Every pattern that the Rust side paints as a scene is handled here: learning canvases, diagrams, the svg atoms and the game canvas, plus the game-hud pattern. The whole file is compiled only when the native feature is on and the target is not wasm, which is the cfg attribute at the top.

The module comment explains the pipeline. Props go to a display-list packet through SceneHost from orbital_canvas, a renderer draws that packet into an offscreen texture on the window's shared wgpu device, and vello composites the texture into the Blitz scene. Because Blitz treats a document with a canvas paint source as animating, the canvas repaints every frame without a timer of its own.

NS is a log target constant. Converted is a type alias for a tuple: the last Value converted, the theme, the scene document and a map of converted drawables. A thread_local static named CONVERTED holds a RefCell of a map from pattern name to that tuple. thread_local gives each thread its own copy, and RefCell moves borrow checking to run time so the map can be changed through a shared reference.

## Converting and reusing scenes
Lines: 47-165
same_allocation answers whether two Values are the same object in memory, by matching on a pair of Value::Object and comparing with Shared::ptr_eq. The idea is that when the kernel did not re-render a scene, it hands over the very same allocation, so pointer equality is a cheap test for unchanged content.

scene_node returns the frame of scene_doc, cloned as an Arc, a reference counted pointer, so callers share one conversion. scene_doc is the cache. It first looks up the pattern in CONVERTED and reuses the document when the allocation, the theme and the split mode all match. Otherwise it decides whether the 2D walk draws the drawables. If not, it builds a whole document with scene::host_node and stores it. If so, it takes the previous per-drawable map with std::mem::take, which swaps in a default and avoids a clone, then converts each drawable only when its pointer address was not seen before. The result is a SceneDoc with a frame and shared drawables.

```mermaid
flowchart LR
A[props Value] --> B[scene_doc]
B -->|same allocation| C[reused SceneDoc]
B -->|changed| D[host_node]
D --> E[CONVERTED cache]
```

## Sizing helpers and readiness tracking
Lines: 167-294
canvas_size reads the scene size through scene::scene_size, which returns a Result. On an Err it logs a warning with tracing and returns None, so a refused scene takes no room. fills_container, fills_width and min_height read optional fields from the node with chained Option methods and compare against expected values.

SceneNode pairs a version number with a SceneDoc. Two more thread_local statics track which canvases are mounted and whether each has drawn a ready frame, and a list of Signal values for watchers. watch_scenes_ready and unwatch_scenes_ready add and remove a signal. NEXT_SCENE is a static AtomicU64, a counter that can be bumped safely from any thread.

scenes_ready is true when at least one canvas exists and all are ready. set_scene_ready matches on a tuple of the found position and the new state to remove, update or add an entry, and when something changed it bumps every watcher signal so loaders render again. box_has_area, drawn_ready and marked_ready are small pure functions. A frame counts as ready only when the program marked it ready, no assets are still pending, and no events are waiting to be sent.

## The paint source
Lines: 296-476
GamePaintSource holds the shared node and host behind Arc and Mutex, an optional SharedDeviceRenderer, the target texture with its handle and size, a start time and a render count. Arc gives shared ownership across threads and Mutex gives exclusive access one holder at a time.

The impl of the CustomPaintSource trait, defined in anyrender_vello, has three methods. resume receives the window's device handle, registers it with orbital_canvas, and builds the renderer. suspend drops the renderer and the target. render does the work for each frame: it skips a box with no area, computes the size in points and a density that fits the device's texture limit, and recreates the target texture when the size changed. The texture usage includes COPY_SRC, which the comment says vello needs.

Then it locks the host, updates scale and viewport, maps a new scene only when the node version changed, refreshes assets, sets the clocks, and asks for a frame packet. The question mark operator returns None early when the packet is absent. The renderer draws the packet to the texture, readiness is recorded, and the texture handle is returned as an Option.

```mermaid
sequenceDiagram
participant B as Blitz
participant P as GamePaintSource
participant H as SceneHost
B->>P: render width height
P->>H: set_scene_doc and clocks
H-->>P: frame packet
P-->>B: texture handle
```

## The SceneCanvas component
Lines: 477-780
SceneCanvasProps derives Props, Clone and PartialEq and uses props attributes for into and default conversions. SceneA11y is a plain struct of optional accessibility strings with derives for Default and PartialEq. SceneA11y::from_props reads each attribute with two small closures, one for strings and one that turns booleans into strings. scene_presentation returns the merged class name and the accessibility data.

SceneCanvas is a Dioxus component. It uses use_hook to create state that lives as long as the component: the shared node cell, the scene host, a counter of held fingers and a scene key. When the incoming node differs from the stored one, it replaces it and bumps the version. use_wgpu from dioxus_native registers a paint source and returns an id, which is placed into the canvas src attribute. use_drop registers cleanup closures that unregister canvas access and readiness.

A use_future task loops every sixteen milliseconds, takes events the host queued from repainting, and delivers them. The canvas element then carries accessibility attributes and mouse, touch and wheel handlers. The wheel handler first offers the wheel to the scene, and if the scene does not own it, falls back to zoom with a factor from powf. A filling canvas is wrapped in a box div.

## Input delivery and the first atlas helper
Lines: 781-900
pointer converts a mouse event into element coordinates, maps the trigger button to a number, locks the host, sends the input, and drains the queued events to the sink. touch reads native touch data with downcast, which returns an Option so a foreign event type is ignored, stores how many fingers are still down, and forwards the changed finger. pointer_id adds one to a touch id so a finger never shares id zero with the mouse.

TouchPoint is a Copy struct, and touch_points sends every point to the host as its own pointer and returns the emitted events. deliver walks the emits in order, converts each payload from JSON to a Value with serde_json, and calls the sink, or logs a warning when the payload is refused. The sink is an EventSink callback defined in the renderer module.

SceneCanvasRenderer is a struct with a static name. atlas_image builds a node and renders a SceneCanvas. atlas_panel starts here and continues in the next part.

```mermaid
flowchart LR
A[mouse event] --> D[host input]
B[touch event] --> C[touch_points]
C --> D
D --> E[deliver]
E --> F[EventSink]
```

## The panel, the generic renderer and the card frames
Lines: 901-1040
atlas_panel finishes by building the canvas element for the panel, hiding it from assistive technology when it only fills a parent. geometric_pattern_scene renders a decorative scene that always fills its parent and is hidden from accessibility.

The impl of DioxusPatternRenderer for SceneCanvasRenderer returns self.name as the pattern name. render gets a split scene doc, then checks whether the name is a learning card pattern or graph-view and hands off to a specialized function. Otherwise it reads class, style and the fill flags and renders SceneCanvas with the view's sink.

graph_view_frame wraps the canvas in a relative box and paints a surface only when no card is already around it, checked with try_consume_context. learning_card builds a card with an optional h4 title made from a typography spec, and sets an aspect-ratio style from the scene size. fill_parent_atlas_panel builds props with the json macro and calls atlas_panel with fill on.

```mermaid
flowchart LR
A[SceneCanvasRenderer] -->|learning card| B[learning_card]
A -->|graph-view| C[graph_view_frame]
A -->|other| D[SceneCanvas]
B --> D
C --> D
```

## The HUD and the registration
Lines: 1042-1093
GameHudRenderer is the game-hud pattern. It reads a list of stats from the props with get_hud_stats, then for each stat looks up the first row of its source entity in the view's entity map and reads the field. The chain of and_then and map ends in unwrap_or_else to show a dash when anything is missing. The label is made readable with humanize_field_name.

register_overrides loops over scene::scene_patterns and registers one SceneCanvasRenderer per name, then registers the HUD. The comment says the shell calls it after the generated register sets, so these hand written renderers win by name. The rest of the crate depends on that order.

## Tests for caching and layout
Lines: 1095-1445
The test module checks the logic without a window. box_has_area is checked on zero sizes. The scene_node test proves that the same kernel allocation gives the same Arc, using Arc::ptr_eq, and that a new value or theme gives a new one. The split test shows that a kept drawable is reused while a changed one is converted again, and that a 3D scene stays whole.

Further tests check drawn_ready, the touch path with two fingers arriving as two pointer ids, that a finger never takes the mouse id, the fill and min height flags, and the default 3D size. The last test in this range checks that a pattern-tile spec yields the expected class name and accessibility struct, using assert_eq on a whole SceneA11y value.

## GPU comparison tests
Lines: 1446-1607
vello_pixels is a helper that builds a real GPU device, draws a circle, a bar and many clipped translucent strokes with vello, copies the texture to a buffer and returns the pixels. It takes a flag for indirect dispatch so the test can compare the two paths. tokio's current thread runtime blocks on the async adapter and device requests.

Two tests use it. One asserts that windows use area anti aliasing. The other asserts that drawing without indirect dispatch gives the same pixels as with it, the case the comment ties to the iOS simulator's Metal. The off helper counts pixels that differ by more than four levels, since overlapping translucent strokes can vary a little. These tests need a real GPU, which fits the native-only gate of the file.
