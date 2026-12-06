## What this file is for
Lines: 1-4
This module holds the methods of SceneHost that send things back to the program: canvas events the scene declares, plus reports of direction, motion, size, measurements and origins. Each report is sent only when the value changed since the last one.

## Looking up declared events
Lines: 5-25
canvas_event takes an event name and returns Option of String. It reads the current frame node, looks in its props object (falling back to the node itself with unwrap_or), reads the named field as a string and copies it with str::to_owned. It is pub(super), visible only inside the host module. The result is the name of the program event the canvas declared, or None.

queue_canvas_event calls it and, only when the name exists, pushes an Emit with the event, an empty arg and the payload into scene_events. An undeclared event is silently dropped, so the scene only talks about what the program asked for.

```mermaid
flowchart LR
A[canvas_event] --> B[queue_canvas_event]
B --> C[scene_events]
```

## Change-only reports
Lines: 27-71
report_direction, report_motion and report_resize share one pattern: return early if the canvas declares no event, compare against a remembered last value (direction_reported, motion_reported, resize_reported), and queue the event only if it differs. The remembered values are Options, so None means nothing was sent yet.

Resize divides the viewport by the density to get CSS pixels, and motion reports the reduced preference as the opposite of the motion flag. The let-else form in report_resize returns when no viewport exists.

```mermaid
stateDiagram-v2
[*] --> Unreported
Unreported --> Reported : first value queued
Reported --> Reported : value changed
Reported --> Reported : same value skipped
```

## Measured sizes and origins
Lines: 73-134
report_measured waits while theme faces are still loading, since text shaped in a fallback face has the wrong size. It builds a Vec of tuples of id, width, height and lines, compares it with the last reported list, and when it differs pushes a measureEvent Emit with an items array built by map and collect. The last list is stored after the event is looked up.

report_origins uses let-else with a closure that returns Option, so the question mark inside it ends the closure early on any failure. It reads originsEvent and calls frame_origins from game_canvas_2d, which is defined elsewhere, and emits the page offsets as a JSON map when they changed.

## Draining and use in the crate
Lines: 136-150
has_scene_events checks for queued events. take_scene_events and take_input_events use std::mem::take, which swaps the Vec for an empty one and returns the old contents, so the host drains the queue without a clone. The frame loop in the sibling modules calls the report methods each frame, and the C API hands drained events to the shell.
