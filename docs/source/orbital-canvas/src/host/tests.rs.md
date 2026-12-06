## What this file is for
Lines: 1-85
This file is the unit test module of the host layer in orbital-canvas. It is pulled in from the host module with a use super::star line, so every test sees the private items of the host: Canvas, SceneHost, the packet module, the mappers module, and the fields the tests poke at directly, such as drags, memory, pointer_regions, text_hits and input_queue. A child test module can read the private fields of its parent module, which is how these tests assert on internal state without public getters.

The file opens with small helpers shared by the first group of tests. The graph function builds a serde_json value with the json macro: a graph-canvas node with three nodes, one edge and two declared event names, PICK and OPEN. The graph_renderer function makes a headless Canvas, gives it a 600 by 400 viewport and sets that scene. The center_of function finds a drag region by id and returns its center, and empty_spot scans a grid of points for one that no drag region contains. Both use iterator chains, find and flat_map, with closures that borrow the renderer.

Each test is a plain function with the test attribute, named as a sentence. Many are paired with a control test whose name starts with control, which checks the opposite case so the main assertion cannot pass by accident.

```mermaid
flowchart LR
  A[graph] --> B[graph_renderer]
  B --> C[center_of]
  B --> D[empty_spot]
  C --> E[tests]
  D --> E
```

## Graph drags, taps and zoom
Lines: 86-175
The first tests drive a graph canvas with synthetic pointer input. Dragging a node moves its drag region and queues no tap event, and a new scene with the same nodes keeps the dragged position. A tap on a node queues the declared PICK event. A drag on empty space pans every node by the drag distance.

The zoom tests show that a pinch scales about its focus point and is clamped at three times, and that the zoom buttons scale by one point two, stop at zero point three, and reset to an identity view. The view lives in memory.view as a tuple of scale and two offsets, and the tests compare floats with an absolute tolerance instead of equality, the normal way to test floating point code. A view_command call returns a Result, and an unknown command is refused with Err and leaves the view unchanged, which shows error handling as a value instead of a panic.

A double tap fires the double click event only over a node, and the pan_by helper factors out a repeated drag. The last test here checks that a new scene with the same nodes keeps the view, while a mostly new node set lays out and fits again.

## Long press, pointer regions and caret hits
Lines: 176-420
The drawn_texts helper walks the packet's draw commands with filter_map and a match on the DrawCommand enum, keeping only Text variants. A long press on a truncated label shows its full text until the next touch, and a long press on a label that fits shows nothing extra.

The region and pointer_host helpers build PointerRegion values by hand, each with a rectangle, a rotation and a set of PointerEvents named DOWN, UP, ENTER, LEAVE and MOVE with the region id appended. That gives the tests a scene host with no scene at all, only hit regions. Tests then check that a press on hit text reports the caret index nearest the press, using the text_hits table that lists glyph edges per line.

The moves_scene function builds a canvas whose pointerMoves setting is either captured or all. A captured canvas sends move events only while a press holds capture, while an all canvas sends hover moves too. The scaled world scenes show that input arrives in screen coordinates while the payload reports world units, and a retina test shows that hit testing uses CSS pixels even with a surface scale of two. The final test in this part checks that hovering into a region enters it and that a leave input leaves it and clears the pointer.

## Capture, rotation and the frame clock
Lines: 421-575
These tests pin down the pointer state machine of the host. The topmost region takes enter, and moving to another region leaves the first. A region without events produces none. A press captures its region, so the up event arrives even when the pointer is outside, and a press outside every region captures nothing. A rotated region is hit by its rotated bounds, with an unrotated twin as the control.

A frame packet carries the pointer position and the clock, and a leave input clears the pointer. The measurement tests show that a changed text measurement is reported once through the declared measure event, and an unchanged one is not repeated, while a scene without a measure event sends nothing.

```mermaid
stateDiagram-v2
  Idle --> Hovering : hover into region
  Hovering --> Idle : leave
  Hovering --> Captured : touch-down
  Captured --> Captured : touch-move
  Captured --> Idle : touch-up
```

## Declared events and the semantic tree
Lines: 576-806
The host_with helper starts from a minimal free-projection canvas node and copies extra properties onto it, using serde_json object iteration and index assignment. The sem_scene helper builds shapes that carry a semantic role and name for the accessibility tree.

The tests in this stretch share one rule: an event is sent only when the scene declares its name. Text input, key and access events carry their declared payload, and the KeyMods struct is built with struct update syntax and a Default impl. Undeclared events send nothing, so only the declared key event appears. Resize is sent once per size in CSS pixels, and the surface setter takes size and scale together so the program never sees the physical size first. A zero scale is refused with an error.

The direction and motion preferences are reported once and again only when they change. A scene set from text is compared with a scene set from a parsed node: the frames must match, a drawable whose text did not change keeps its Arc pointer, checked with Arc::ptr_eq, and malformed text is refused while leaving the earlier scene drawn. The semantic tree test checks that the tree follows relayouts.

```mermaid
flowchart LR
  A[host_with] --> B[declared event]
  B --> C[take_scene_events]
  A --> D[undeclared event]
  D --> E[nothing queued]
```

## Springs and animated scenes
Lines: 807-900
The sprung helper builds a rect whose width has a spring with a stiffness and damping. The tests show that the first scene has no motion, a changed width starts from the displayed value and settles after repeated set_clock calls, and a drawable without a spring jumps. Reduced motion snaps a spring to its target, and turning motion off snaps what was in flight.

The loop in the settling test advances a simulated clock in sixteen millisecond steps while wants_frames stays true, with an upper bound so a bug cannot hang the test. The colour test uses a SpringBank directly and checks that a colour spring goes through rgba values and ends at the target blue. The SpringBank type itself is defined in the spring module of orbital-canvas-base, not here.

## Material liveness and headless GPU goldens
Lines: 901-1081
A live material asks for frames and a static one does not. Then the tests turn to the GPU path. The packet round trip test serializes a GameRenderPacket with serde_json and parses it back with a core-base helper, which shows derive based serialization.

The device limits test checks that the device requests the adapter's real texture resolution, because a retina phone surface is larger than the WebGL2 downlevel cap, while other limits stay at downlevel defaults. Every GPU test starts with a match on Canvas::new_headless and returns early on Err, so a machine without an adapter skips instead of failing. That is a deliberate use of early return in tests.

The golden test renders a Clear command and a red Quad into a 64 by 64 buffer and checks the buffer length, that at least one byte is nonzero and that the center pixel is red dominant. The blank packet test is its adversarial pair: an empty packet must give an all zero buffer, which proves the first assertion is not vacuous.

```mermaid
flowchart LR
  A[GameRenderPacket] --> B[Clear]
  A --> C[Quad]
  B --> D[render_packet_to_rgba]
  C --> D
  D --> E[pixel check]
```

## Floor plans, asset settling and the 3D board
Lines: 1082-1265
The floor_plan function builds a positioned-canvas with one table item. Dragging past the tap slop queues a clamped move event and suppresses the tap, the item keeps its grab offset, and a far drag is clamped to the plan size minus the item size. A plain tap selects, and a read-only plan does not drag.

The settle test writes a PNG and an atlas JSON file into a temp directory with the image crate and std::fs, builds an atlas-image node pointing at file URLs, and calls settle_assets with a duration. Once the atlas has loaded, the sprite is drawn, and an atlas that never loads draws nothing while settle_assets still returns. Closures like node and sprites capture their environment by reference.

The 3D tests use a board_3d scene. A click queues the tile event only when the scene declares tileClickEvent, and dragging orbits the camera without sending a click. The zoom call returns true for a 3D scene, so the wheel goes to the canvas, and false for a still 2D scene, which leaves the wheel to the page.

```mermaid
sequenceDiagram
  Test->>SceneHost: touch-down and touch-up
  SceneHost->>SceneHost: view3d picks tile
  SceneHost->>Test: TILE event
```

## Input queue and the shared device renderer
Lines: 1266-1405
The input_events test shows that Canvas::input queues events in input_queue and that take_input_events drains the queue, and a render call drains it as well even in headless mode. Drains use ownership transfer: take_input_events returns the Vec by value and leaves an empty queue behind.

The next test builds its own wgpu instance, adapter and device with pollster::block_on to run the async requests synchronously, wraps the device and queue in Arc, and builds a SharedDeviceRenderer. This is the host device path, where the embedding app owns the GPU device. The test creates a target texture, renders the same Clear and Quad packet into it, copies it to a CPU buffer with copy_texture_to_rgba, and checks the same red dominant center pixel as the owned device path.

## Fetched sprites and animation requests
Lines: 1406-1556
The sprite test writes a uniform red two by two PNG, waits in a polling loop for the asset cache to resolve the file URL on its spawned thread, then renders a Sprite command through the textured pipeline and checks the center pixel. The poll loop is bounded at two seconds so a failing fetch fails the test.

The pulse tests use a svg-pulse scene. The ring_alpha helper unwraps a Faded wrapper if present and reads the stroke colour alpha from the first Path command, using match with a panic arm for the unexpected case. An animated scene reports is_animated and wants_frames, and set_motion false turns that off, with the true call as the control. A static ring runs no frame loop, an animated false pulse declares no motion, and a canvasTheme motion switch is honoured.

## Reveals, timed animations and liveness
Lines: 1557-1800
The reveal_host and painted_glyphs helpers build a text with a reveal setting and read which glyphs are painted at a given epoch clock. Particle emitters ask for frames while particles live, and a burst emitter stops once its particles die while a rate emitter keeps going. A text reveal asks for frames while it runs and shows complete text under reduced motion.

The started_host helper builds an animation with a startMs, a duration and optional looping. A startMs animation wants frames until it ends, a loop never ends, and reduced motion shows the end state. The liveness test shows that the scene is read for what keeps it moving once when the scene is set, using the liveness_reads counter, and not at every frame.

The world fx test builds a draw-fx-layer with an item that has ttl, maxTtl and bornAt. At epoch times the ring stroke alpha is read from the packet, and the scene's own ttl value is unchanged, so remapping at the epoch clock does not change kernel state.

## The host clock and the first frame
Lines: 1801-1877
These tests check that frames are a pure function of the host clock. A second on, the first ring has faded, the same time gives the same frame, and time zero is the zero percent keyframe with opacity zero point four, matching the web. A new scene does not restart the clock, so the phase survives a scene update, and with motion off the host draws the rest frame. Without any host clock the scene draws its first frame, the same as time zero.

```mermaid
flowchart LR
  A[set_clock] --> B[frame_packet]
  B --> C[ring_alpha]
  D[set_motion false] --> E[rest frame]
```

## Wheel events and scrolling canvases
Lines: 1878-2131
The wheel_scene function marks one hit region as wheel taking, and the host wheel call returns a bool telling the embedding page whether the canvas kept the wheel. Over a region that declares wheel, the host sends the declared WHEEL event with target, position, deltas and a zoom flag, and returns true. The control tests show that a plain hit region, empty space, and a canvas without wheelEvent all leave the wheel to the page. The zoomWheel setting extends this: a pinch or Ctrl wheel over such a region is the canvas's, while a plain wheel is the page's.

The scroll_scene function declares a page scroll with a height, an event name and a report interval. The clocked_page helper builds a material shape, optionally on a scrolling page. A live material that has scrolled out of view asks for no frames and asks again when it is in view, and the edge test checks that touching the view edge by any amount counts as in view. An anchored material reads its elapsed time at every frame, and fixed materials keep their frames however far the page scrolls.

```mermaid
sequenceDiagram
  Page->>SceneHost: wheel at point
  SceneHost->>SceneHost: find region taking wheel
  SceneHost->>Page: true when kept
```

## Page scroll, culling and the contrast probe
Lines: 2132-2323
The nested group control checks that a live material the host cannot place, such as one in another anchor, in a scroll clocked animation, or inside a group, keeps its frames. The command_text helper formats a draw command with Debug so tests can compare commands for equality without implementing PartialEq.

A scrolling canvas takes the wheel and moves everything but its fixed drawables, and the page scroll is clamped to the content height minus the view height. The rows_scene function builds many rows, and the culling test shows that a long page scrolled far draws only the rows near the view, at most eight commands out of more than a hundred, while a page without scroll draws every row. A fixed drawable is still drawn however far the page scrolls. The last control shows that the contrast probe reads the whole page, not just the drawn band.

## Fling, glide and scroll reports
Lines: 2324-2552
The flung helper simulates a touch drag with timestamps, then a touch up. The velocity tests show that a fling uses the finger's speed over its last moments rather than one jittery sample, that a finger which stops before it lifts does not fling, and that a steady drag of sixteen units every sixteen milliseconds gives about a thousand units a second. A glide decays by zero point nine nine eight per millisecond, so about a seventh of the speed remains after a second.

A press after scrolling hits what is drawn there and reports scene coordinates, while a fixed bar reports where it is drawn. The semantic tree follows the scroll except fixed nodes. The offset reaches the program at most once per report interval, with a trailing report for the last move, and a pending report keeps the clock running. A touch that travels scrolls the page, glides on and rests, and the resting offset is reported. A touch on a drag region keeps its travel, and a touch inside the slop is a tap. A scroll clocked animation plays at the page scroll without a host clock.

```mermaid
stateDiagram-v2
  Down --> Dragging : past slop
  Dragging --> Gliding : touch-up with speed
  Dragging --> Resting : stopped before lift
  Gliding --> Resting : speed decays
```

## Path morphs and multi-touch capture
Lines: 2553-2700
The morph tests add a path drawable whose animation has keyframes with different outlines. On the scroll clock the first point moves halfway as the page scrolls halfway and scrolling back undoes it. On the paint clock a morph needs frames and a duration. A missing duration is refused, a startMs on a morph is refused rather than ignored, outlines with different subpath counts are refused, and a non-path shape is refused. All of these use is_err on the set_scene Result.

The touch helper calls input_pointer with a pointer id and returns the queued events. A second finger reaches the capturing region with a touches array in every payload, listing each pointer id and position. The first press alone carries no touches. A further release is reported as a move that shows the remaining touches.

## Leftover pointers and timed mapping
Lines: 2701-2847
After the primary pointer lifts, the host reports the pointer still down with the remaining touches and then goes quiet, so a leftover pointer sends nothing, and a new press is primary again. A second finger with no capture sends nothing and starts no tap, and the primary's tap anchor is unchanged.

The timed mapping tests use counters exposed for tests: timed_maps and timed_prepares. A finished timed scene is mapped once, a fade the packet plays is never remapped, and a live typed reveal maps every frame and once more when it settles. The prepared field is a Mutex, locked in the test to compare the mapping's handed over value with a fresh prepare_doc call. A settled timed frame follows a new scene, so the end state of the new scene replaces the old one.

```mermaid
flowchart LR
  A[set_scene] --> B[prepared props]
  B --> C[frame_packet]
  C --> D[timed_maps]
  C --> E[timed_prepares]
```

## The contrast audit module
Lines: 2848-3122
The contrast_audit module is a nested module with its own use super::star and imports of packet types. It defines colour constants as arrays of four floats, and helpers: ground makes a full Quad, text makes a Text draw command with size, weight and an optional Halo, host submits a hand built packet to a SceneHost, and all runs contrast_audit_all and returns an Option, printing and returning None when no GPU adapter exists so tests can skip.

The tests check the WCAG rules. A fully transparent text is not audited and a faint one fails. Black on white measures twenty one and passes. Grey 999 on white measures about 2.85 and fails the 4.5 requirement. Large text needs 3, and bold text from 18.66 pixels needs 3, while eighteen pixel bold keeps 4.5. Text over a gradient reports the worst end, a halo is the backdrop of its text, text outside every fill measures against the clear colour, and text in a clip group is audited without being painted into its own backdrop. Text with nothing behind it has no ratio and is not a failure, and a host with no scene audits nothing. The ratio function wcag_ratio is defined in the contrast module of orbital-canvas-base.

```mermaid
flowchart LR
  A[ground] --> B[host]
  C[text] --> B
  B --> D[contrast_audit_all]
  D --> E[ContrastFinding]
```

## The embedded 3D scene module
Lines: 3123-3361
The embedded_scene3d module tests a draw-scene3d drawable placed inside a 2D canvas. The node function builds a canvas with one embedded scene in a 32 by 32 rect and an optionally animated box mesh. The meshes helper digs the Scene3D out of a Target command with a slice pattern match, and serializes its meshes to JSON so poses can be compared.

With motion the pose follows the clock, and with reduced motion the pose is the same at every instant and equals the unanimated scene's pose. A moving scene asks for frames, and a still one or reduced motion does not. The headless paint test renders the packet and checks that every painted pixel lies inside the rect, and that a packet scrolled by sixteen moves the painting by sixteen pixels. On a page with text, a spinning object is remapped alone and never the page, timed_maps stays zero, and the headline command is unchanged. A pulse beside the spinner still maps per frame. The last test checks that a tinted sprite paints in the tint and an untinted one stays black.

```mermaid
flowchart LR
  A[draw-scene3d] --> B[Target]
  B --> C[Scene3D]
  C --> D[meshes]
  D --> E[pose compare]
```

## Glow fades and sprung text
Lines: 3362-3600
The glow_host function builds an ellipse with a shadow and a startMs animation. The test shows that a fading glow is wrapped in a Faded command with an opacity that changes while its inner content stays identical, so the cached content is reused. An unanimated glow has no wrapper.

The sprung_text module builds a long wrapped text with a spring and optionally a timed animation and a typed reveal. The moves_to_the_new_rect function is parameterized by a bool and called from two tests. It checks that the text is in flight, not jumped, after a hundred milliseconds, and ends equal to a fresh host given the final rect. A plain text jumps, and an unchanged spring text stays put and wants no frames.

The last tests in this stretch cover scroll and semantics. The semantic revision number moves exactly when the tree would answer differently: a scroll moves it, a scroll by nothing does not, and a new scene does. The semantic tree JSON is written once per change and handed back until the next one, counted by an atomic counter read with Ordering::Relaxed.

## Scroll requests and split liveness
Lines: 3601-3674
A scroll_to request carries a y and a request number. The page moves once per request number, so the same number set again is not applied twice, a new number is clamped to the content, and without any request the page stays where the reader left it. Numbered requests are an idempotence trick for a declarative scene that is set again on every change.

The liveness test builds a SceneDoc with the split constructor, which holds drawables as shared Arc items. It checks that the liveness read of a split scene equals the whole scene's, that a drawable shared between two scenes keeps its part, and that parts of drawables that left are dropped.

## Origins and what presses report
Lines: 3675-3762
A scene can declare named origins, offsets that drawables attach to. A press on a drawable inside an origin reports that origin's offset as originX and originY, and a page drawable reports none. The second test builds nested origins where inner is relative to card, and checks that the canvas reports resolved offsets once per change through originsEvent, reports the moved offsets when the card moves, and reports nothing when no event is declared.

```mermaid
flowchart LR
  A[card] --> B[inner]
  B --> C[drawable a]
  A --> D[originsEvent]
  D --> E[ORIGINS payload]
```

## Pinned canvases after scrolling
Lines: 3763-3970
The last group guards one regression: a pinned canvas inside an origin must still draw after the page scrolls. The pinned_canvas_page function builds a tour with a fixed group, an optional clip, an optional material and an optional scroll clocked part, plus many rows of page content. The draws_pinned_ground helper searches the Debug text of draw commands for the ground rect size and checks it was not shifted to a negative y.

The tests loop over combinations of clip, material and scrolled part, using tuples in an array and for loop destructuring. They check the pinned ground at rest and after a wheel scroll, then on the epoch clock while an entry animation plays and after it settles, then when the scene arrives as text and is reused after another drawable changed. One test inserts an empty pinned drawable before the canvas and maps again. The control test nests fixed groups and checks that one pinned range covers them, using the packet's pinned list of index pairs.

Nothing outside the crate imports this file. It compiles only under cfg test and exercises the host API that the web, native and mobile shells call: set_scene, input, wheel, set_clock, frame_packet and take_scene_events.

```mermaid
flowchart LR
  A[pinned_canvas_page] --> B[SceneHost]
  B --> C[wheel]
  C --> D[frame_packet]
  D --> E[draws_pinned_ground]
```
