## What this file is for
Lines: 1-56
This module handles pointer input for SceneHost: taps, hovers, drags, multi-touch, zoom and 3D input, routed to the regions that a scene declares. It starts with use super::star to share the parent's imports.

TouchRoute is an enum with Primary, Further and Ignore variants and says whose a pointer event is. Touch is a small Copy struct for one held pointer. contains tests a point against a Rect, and region_contains first rotates the point around the region center by the negative rotation, using sin_cos, so a rotated rect can be tested as an axis-aligned one. ActiveDrag records the region id, the grab offset and whether it moved. TAP_SLOP is a public constant of 10 logical points: farther than that between down and up means a drag, not a tap.

to_packet_units uses a match on a tuple of Option references with a guard to scale a pointer from viewport points into packet units when the packet is stretched onto the surface.

```mermaid
classDiagram
TouchRoute <|-- Primary
TouchRoute <|-- Further
TouchRoute <|-- Ignore
```

## Zoom, double tap and the entry points
Lines: 58-143
double_tap finds the double-tap region events with emits_in, copies them with to_vec and extends the scene event queue. view_command parses a zoom-in, zoom-out or reset string and turns an unknown one into an Err with ok_or_else. zoom dollies a 3D camera, or stores a pending zoom for a pannable 2D scene, and returns whether the scene takes zoom.

input is a thin wrapper over input_pointer with pointer id zero. input_pointer sends 3D scenes to input_3d, converts units, asks track_touch for the route and then acts on the TouchRoute with a match. A further pointer reaches only the region holding capture, an ignored event returns, and the primary pointer goes on to input_primary. A touches payload is set before and cleared after each dispatch.

```mermaid
flowchart LR
A[input] --> B[input_pointer]
B --> C[track_touch]
C -->|Primary| D[input_primary]
C -->|Further| E[further_pointer]
B -->|3D scene| F[input_3d]
```

## Tracking touches
Lines: 145-213
track_touch updates the list of held pointers and returns the route. The match is on a tuple of the event name and the primary pointer, with string literal patterns, or-patterns and guards. A first touch-down becomes primary, other pointers are further when known or pressing, and the rest are ignored. Down and move update or insert a Touch and keep the list sorted by id with sort_by_key. Up and cancel remove it with retain and clear the primary when it was that pointer.

gesture_payload uses bool::then to build a JSON array of held pointers only while more than one is or was down. further_pointer sends a further pointer's press, move or release to the captured region with emit_pointer.

## The primary pointer
Lines: 215-294
input_primary first lets scroll_touch take the event, then handles hover and leave. A touch-down stores the position, looks for a drag region from the top with rev and find, and chooses between a drag and a background pan. Touch-move either pans through the scene memory and relayouts, or calls drag_to. Long-press cancels the tap and drag and queues a press. Touch-up decides a tap: the pair counts if no drag moved and the distance, using hypot, stays within TAP_SLOP, and then the hits under the point queue their events. Every event is also pushed on input_queue as an InputEvent.

## Regions, hover and emitted events
Lines: 296-409
region_at searches pointer regions from the last drawn with rev, so the topmost wins. emit_pointer takes a function pointer typed fn from PointerEvents to a reference to an Option of String, and callers pass a small closure such as the one that picks leave. It builds an Emit whose payload carries the target, position, optional origin offsets, optional touches and, for a press on a text, the caret index. The comment in the file says the key is target and not id, because an id would seed a dispatch on a row.

hover_to emits leave for the old region and enter for the new one only when the region under the pointer changes. pointer_moved honors a pointerMoves setting of captured. pointer_input maps each event type to enter, leave, down, up and move events and keeps capture.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Hovered : pointer over region
Hovered --> Captured : touch-down
Captured --> Hovered : touch-up
Hovered --> Idle : leave
```

## Drags, 3D input and use in the crate
Lines: 411-500
drag_to returns early through let-else unless a touch and an active drag exist. After the slop is passed it computes the new top-left in scene units. A pinned region stores its position in memory and relayouts. Otherwise it clamps the position to the region's bounds and queues each move event.

input_3d maps the button number to a scene3d Button, reads the declared unit and tile click event names, and passes pointer events to the 3D view. On release a match on the Pick result emits a unit event with id, x and z, or a tile event with x and z.

The C API calls input, input_pointer, wheel and zoom on a SceneHost, and the shells drain the resulting events with take_scene_events from the events module.
