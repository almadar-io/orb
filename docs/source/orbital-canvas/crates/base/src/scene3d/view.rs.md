## What this file is for
Lines: 1-26
This file is the interactive side of a 3D canvas, shared by every host. The module comment lists what it ports or provides: three-stdlib's OrbitControls as the host configures it, picking that turns a pointer into the scene's click events, the scene-edit gestures of Canvas3DHost, FollowCamera3D's easing and the host's imperative camera handle.

It imports view_projection from the camera module, several model types, Mat4 and Vec3 from glam, a BTreeMap and f32 constants. The private constants name the tuning values: DAMPING 0.05, MIN_DISTANCE 2, MAX_DISTANCE 100, MAX_POLAR a little below a quarter turn, ZOOM_SCALE, CLICK_SLOP and the edit drag gate, FOLLOW_RATE and GROUND_MARGIN. Constants are fixed at compile time and carry the type in their declaration.

## Result types and small structs
Lines: 26-125
Pick is an enum with two variants that carry data: Unit with an id and a scene position, and Tile with integer cells. Release wraps a Pick or one of two edit-mode results, Select with an optional id and Move with an id and a cell. EditMode holds the selected id. DragPreview, GroundExtent and Follow are plain data structs. EditDrag is private and keeps the id, the start point and whether the pointer moved.

Button is a public enum, and Gesture is a private enum with Rotate, Dolly, Pan and TouchDollyPan. Both derive Copy, so they are passed by value. Spherical is a private struct with radius, phi and theta, and it has two methods: from_offset converts a vector to spherical form, with atan2 and a clamped acos, and offset converts back. These are the orbit camera's coordinates.

```mermaid
classDiagram
Release --> Pick
Release --> Select
Release --> Move
Pick --> Unit
Pick --> Tile
```

## Scene3DView state and setters
Lines: 127-264
Scene3DView holds everything the controller remembers: the scene, the base camera, eye and target, accumulated rotation, scale and pan deltas, the viewport size, the damping flag, the active pointers in a BTreeMap keyed by pointer id, the current gesture, click tracking, pinch data, edit state and optional follow state. It derives Debug and Default, and new fills in a few starting values and uses struct update syntax, dot dot Default::default, for the rest.

set_scene takes the scene by value. If its camera differs from the stored base, it matches on a pair of the follow and base options to decide where the eye starts, then resets the orbit. A match on a tuple is a compact way to cover combined cases. camera builds a Camera with struct update from the base. set_edit clears drag state when edit mode ends. orbit_enabled is true only when there is no edit mode, no follow camera and the scene allows orbit.

pointer_down records the pointer and, for the first pointer, starts a gesture from the button, or a rotation for touch, and in edit mode starts a drag if a tagged drawable is under the pointer. A second touch pointer begins a pinch gesture.

## Moving, releasing and wheel
Lines: 265-442
pinch_distance and pinch_midpoint read two values from the pointer map's values iterator. pointer_move returns a bool saying whether something changed. It uses let else to leave early when the pointer is unknown, accumulates the total movement, and sends edit mode to edit_move. Otherwise it changes the rotation, dolly or pan deltas by gesture and calls update.

edit_move computes the ground cell under the pointer, applies the drag gate, and sets a DragPreview only when it differs from the last. pointer_up delegates to pointer_release and keeps only a Pick. pointer_release removes the pointer and, when the last one lifts, resolves the result: in edit mode a drag that moved becomes a Move, a drag that never moved toggles the selection, and no drag deselects; outside edit mode a release that barely moved is a click through pick. wheel changes the scale, and pan_by turns pixel movement into a world pan using the camera's inverse view matrix and either the field of view or the orthographic height.

```mermaid
stateDiagram-v2
[*] --> Down : pointer_down
Down --> Moving : pointer_move
Moving --> Moving : pointer_move
Down --> Released : pointer_release
Moving --> Released : pointer_release
Released --> [*]
```

## Frames, camera handle and update
Lines: 443-531
frame advances damping and returns whether the camera still moves; a following camera is skipped. advance takes a time step: a following camera lerps its eye and target toward the mapped pose by the smaller of one and the step times five, or fully when damping is off, and otherwise it calls frame. Vec3::lerp mixes two vectors.

camera_position, set_camera_position, look_at and reset_camera are the host's imperative camera handle. Each returns false when there is no base camera, and the setters call update so the orbit limits apply.

update is the heart of the orbit. It converts the eye offset to Spherical form, adds the damped deltas, clamps the polar angle and the radius, applies the pan, and converts back. It then decays the deltas by the damping factor, or clears them without damping, resets the scale, and returns whether the eye or target moved by more than a small squared distance.

## Rays and picking
Lines: 532-675
ray builds the pointer's world ray. It uses the question mark operator on Options, clones the scene with the user's camera through struct update, inverts the view-projection matrix and projects near and far points from normalized coordinates. nearest_tagged loops over meshes that have an id and, for each triangle of each mesh, transforms three points, billboards using the camera's right and up vectors when the material is a Flat billboard, and tests the ray with ray_triangle, keeping the smallest distance. Its return type borrows a string slice from the scene, so the result is tied to the borrow of self.

ground_hit finds where the ray meets the ground plane and converts to scene cells, rejecting hits outside the optional extent plus a margin. ground_cell rounds with js_round. pick combines the nearest tagged mesh and the ground by distance in a match with a guard, honours the two event flags, and for ground hits looks in the cell list from the end so a later drawable wins.

```mermaid
flowchart LR
A[ray] --> B[nearest tagged]
A --> C[ground hit]
B --> D[pick]
C --> D
D --> E[Pick]
```

## Helpers and the first tests
Lines: 676-900
js_round matches JavaScript's Math.round, with halves going toward positive infinity, using floor of the value plus one half. ray_triangle is the Moller-Trumbore ray-triangle test for both faces and returns the distance as an Option, using then_some for the last step.

The test module builds a scene with one box and a flag cell, a view helper, and a screen helper that projects a world point to pixels. The tests check unit and tile clicks, ground cells with ids and the event flags, that a drag orbits and is not a click, that orbit limits hold, that a new camera pose resets the orbit while the same pose keeps it, and the edit selection and deselect rules.

## Remaining tests
Lines: 901-1000
These tests cover edit-mode drags and picking details. A drag past the gate previews the ground cell, does not repeat the same preview, never orbits, and moves once on drop. The ground extent bounds picking, and without one the plane is unbounded. A named regression test checks that a billboard mesh is picked where it is drawn after an orbit, while an unturned quad seen edge-on is not. Another checks that a later drawable on a cell takes its click and that js_round rounds halves up.

## Follow camera and camera handle tests
Lines: 1001-1074
The following helper creates a view with a Follow start pose. The tests check that a follow camera starts at the framing pose and eases at three's rate, caps at one and settles; that a new follow pose eases instead of snapping and that reduced motion snaps; that orbit damping never moves a following camera; and that the camera handle moves, aims and resets the camera within the orbit limits, and returns false or None with no scene.

The module root re-exports Button, Pick and Scene3DView, so a host crate, defined elsewhere, drives pointer, wheel and frame events into Scene3DView and reads the camera back each frame.
