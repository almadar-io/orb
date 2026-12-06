## What this file is for
Lines: 1-10
This file handles the animations that a 2D drawable declares, inside the game_canvas_2d module of the map crate. It does two jobs: it turns a drawable's animation into a packet animation that the frame plays, and it answers whether a scene has animations, reveals or effects that are still running, so a host knows whether to keep painting.

The file starts with use super::*, which brings in every name of the parent module: Value, Projector, DrawCommand, CanvasSceneError, helper functions such as invalid and parse_path_data, and others defined there. Most items are pub(super), meaning visible to the parent module only, and a few are fully public.

## Building a packet animation
Lines: 11-99
packet_animation takes a node, a projector, a dyn Fn closure that converts scene coordinates to screen, a zoom and the already painted commands. It returns a Result of an Option of the packet Animation type. It first checks with let else that the node has an animation the packet plays, using plays_on_packet from the base crate, and otherwise returns Ok of None.

A closure called number reads a finite float from the animation. If the animation is scroll clocked, from and to are required and each missing value becomes a named error through the need closure; progress then follows the page scroll. Otherwise the paint clock is used: startMs is rejected, durationMs must be above zero, and a loop value of false becomes a single iteration, through then_some. The tuple of clock, duration and iterations is returned from an if expression.

Keyframes are read from the keyframes array, which must not be empty. Each frame needs at; scale, rotate, opacity, the offsets and dashOffset are optional. Offsets are converted from scene units to screen units by calling to_screen and subtracting the zero point. Collecting an iterator of Results into a Result of a Vec with the turbofish collect::<Result<Vec<_>, _>>() stops at the first error.

```mermaid
flowchart LR
A[animation node] --> B[clock]
A --> C[keyframes]
A --> D[morph frames]
B --> E[packet Animation]
C --> E
D --> E
```

## Morphing and the result
Lines: 100-162
For each keyframe that has a d field, the function requires the shape to be a path and the data to be a string. It parses SVG path data with parse_path_data, then converts the path to contours with the base crate's morph module, and aligns each frame to the previous with align_to. Every outline must have the same number of subpaths as the first one, or it returns an error naming both counts. Frames are collected into a Vec of MorphFrame. The origin of the animation is the centre of the painted commands' bounds, or the screen zero when there is none. Finally it builds the Animation struct with linear easing, the clock, the keyframes and the morph frames.

## Animations that start at a given time
Lines: 164-265
has_start checks whether an animation has a startMs, using matches on a nested Result and Option. started_animations walks a node and calls a callback for each startMs animation that the mapper must play at the epoch clock: those on draw-shape, draw-group, draw-text or draw-scene3d that the epoch packet does not already play, and that have a positive duration and some keyframes. The recursion visits props, drawables, children and items.

epoch_animation maps one startMs fade-and-slide on a shape, group or text to a packet animation with an Epoch clock that holds the start time. Offsets use scene units for text and tile widths for shapes and groups. The function returns an Option, and the question mark operator on Option returns None at any missing piece. Collecting into Option of a Vec means one bad keyframe gives None.

epoch_rest_node returns a clone of the node at rest. It removes the animation and, for text and shapes, sets each tracked opacity or offset to its neutral value, because the packet animation replaces them.

```mermaid
stateDiagram-v2
[*] --> Waiting : before start
Waiting --> Playing : epoch reaches start
Playing --> Looping : loop is on
Playing --> Ended : duration passes
Looping --> Looping
```

## Is the scene still moving
Lines: 266-417
clocked_span returns a pair: whether anything moves with the epoch clock and the instant all of it has ended by. It collects four optional ends, from fx, emitters, text reveals and startMs animations, into an array, flattens the Options and reduces with f64::max. Emitter and text_reveal are modules of the crate defined elsewhere.

has_started_animation, started_animation_live and started_animation_until answer for startMs animations. The until function takes the latest end, infinite when one loops. has_active_fx, active_fx_live and active_fx_until answer for effects: an animated sprite, a non-empty fx layer, a text caret or a looping paint-clock animation run forever, and a non-looping animation ends after its duration. They share fx_ends, a recursive function that calls a mutable callback with each end time, and active_fx_until folds the ends into the latest with Option map_or.

## How the crate uses it
Lines: 1-417
The scene walker in the parent module calls packet_animation and epoch_animation while mapping each drawable. The drawable cache calls clocked_span to learn whether a cached walk is still moving. Hosts use the public functions to decide whether another frame is needed.
