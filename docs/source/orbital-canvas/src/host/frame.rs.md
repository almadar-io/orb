## What this file is for
Lines: 1-75
This module owns the scene's clock and its frames. It answers two questions for a host: does the scene want another frame, and what packet should be drawn now. Everything is an impl block on SceneHost, defined in the parent module.

set_clock takes a monotonic time in milliseconds. The first call becomes scene time zero, stored with get_or_insert on an Option. Later calls compute the elapsed seconds, step the springs, relayout when they move, advance the page scroll, and advance a 3D view through as_mut on an optional. set_epoch_clock accepts only a finite positive value. set_motion records the reduced-motion preference and relayouts when springs settle at once.

wants_frames is a long chain of boolean or conditions: a moving 3D view, a scroll velocity, a pending scroll report, an animated packet, live epoch content, unsettled springs, clocked materials, or assets still arriving. A static settled scene needs no loop.

```mermaid
flowchart LR
A[set_clock] --> B[springs step]
A --> C[advance_scroll]
A --> D[view3d advance]
E[wants_frames] --> F[8 more checks]
```

## Clocked materials
Lines: 77-104
clocked_material_wants_frames returns false without motion. On a canvas that scrolls, it judges a top-level rect by its place against the view, so a live material scrolled far away does not keep the loop running. The closure passed to any destructures a tuple of live, anchored and rows. The match on a pair of Options covers a view with known rows and every other case, which counts everywhere.

## Building the frame packet
Lines: 106-202
frame_packet and whole_frame_packet are thin wrappers over frame_packet_at with a flag. The whole version keeps every command and is what the audits read. frame_packet_at replaces the scene inside live 3D targets at the epoch clock, skipping failures with let-else and continue.

mapped_frame_packet is the heavy part. For a timed scene it first reuses a settled packet cached in a Mutex when the asset generation matches. Otherwise it prepares the document once, caching the result in another Mutex, and maps it again from the prepared props at the epoch clock. Poisoned locks are recovered with into_inner. Counters behind cfg(test) count maps. A scene that is not timed falls back to the stored packet, with the 3D camera copied into any Scene3D commands.

```mermaid
sequenceDiagram
participant H as host
participant F as frame_packet_at
participant M as mapped_frame_packet
participant P as present
H->>F: whole flag
F->>M: ask
M->>P: packet
P-->>H: packet at scroll
```

## Presenting and culling by scroll
Lines: 204-310
present resolves animations at the scene time and scroll offset. resolved_at_scroll returns a Cow, so the data is borrowed unless something changed. For a scrolling canvas, near_the_view keeps only commands within one view above and two below. It then stamps time, scroll offset and pointer on the packet.

near_the_view keeps the pinned commands plus those whose bounds touch the window. command_bounds returns an enum with Empty, Anywhere and Box cases. The function then rebuilds the pinned ranges and animation ranges by counting the kept commands before each index. The match on Cow handles Owned by filtering in place and Borrowed by cloning only the kept parts, which is the point of Cow: copy only when needed. settle_assets waits up to a timeout for pending assets and relayouts.

## Liveness of a scene
Lines: 312-403
ClockedMaterial is a type alias for a tuple. Liveness is a struct, derived with Default and PartialEq, that records the epoch time the scene's timed content ends, whether any exists and which top-level drawables paint clocked materials. LivenessPart is the share of one drawable.

read_liveness reuses parts already read for drawables that are unchanged, found by the address of an Arc and checked with a Weak pointer upgrade and ptr_eq. Only new drawables are scanned. Liveness::read collects materials from drawables and children keys with filter_map and flatten, and live_at compares an epoch time to the end time with is_some_and.

## Helpers and use in the crate
Lines: 405-509
replace_target_scene and replace_in walk a command tree recursively. An or-pattern in a match arm groups the variants that hold child commands, Target, Shadow, AdditiveGroup, Faded and ClipGroup, binding the same name commands in each. The first arm uses a guard to match the target id, and Option::take gives the scene to exactly one target.

clocked reads JSON pointers such as material live and target live and recurses into props, drawables, children and items. placed_rows returns the top, bottom and fixed flag only for a plain top-left draw-shape with no animation and no nesting.

The scroll, pointer, audit and canvas modules call set_clock, wants_frames, frame_packet and whole_frame_packet, and the shells use wants_frames to decide whether to keep their render loop alive.
