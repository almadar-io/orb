## What this file is for
Lines: 1-38
This module of the host folder implements page scroll for a canvas that declares a scroll block with a height, an event and a reportMs. The wheel and touch move the page, a released touch glides to rest, and the offset is reported to the program at most once per interval. It adds methods to SceneHost, which lives in the parent module.

PageScroll is a pub(crate) struct that derives Debug, Clone and Default. It holds the offset, the velocity, an optional ScrollTouch and several Option fields that remember what was last reported or applied, so None means nothing yet. ScrollTouch records where a touch started, where it last moved, recent samples for the fling, and whether it took the page. Three constants set the physics: SCROLL_FRICTION, SCROLL_REST and FLING_WINDOW_MS. They are pub(super), visible to the host module only.

```mermaid
classDiagram
PageScroll --> ScrollTouch : touch
PageScroll : offset
PageScroll : velocity
ScrollTouch : samples
ScrollTouch : engaged
```

## Reading what the canvas declares
Lines: 40-98
world_y converts a point into scene coordinates: fixed drawables stay where drawn and the rest are shifted by the offset.

scroll_declared and scroll_to_declared read JSON from the frame node. The question mark operator works on Option here, so the first missing field returns None. as_f64 followed by filter with is_finite rejects NaN and infinity before the cast to f32. scroll_to_declared returns the target y and a request number n.

apply_scroll_to uses let-else with a tuple pattern of two Options. It applies a request once by comparing n with applied_to, resets the velocity, clamps the offset with clamp between 0 and scroll_max, refreshes hover and reports at rest. scroll_max is the content height minus the view height, never below zero.

## Moving and gliding
Lines: 100-178
page_scroll returns the offset, and it is the only public getter. scroll_by adds a delta, clamps it, refreshes hover when the pointer is known, and returns false for a canvas that declares no scroll.

advance_scroll runs each frame with the time step dt. When a velocity exists and no touch is engaged, it moves the offset by velocity times dt, and the velocity decays by the exponential of negative dt times friction. It stops at an edge or below SCROLL_REST. The call to report_scroll at the end reports at rest only if gliding just ended.

report_scroll uses let-else to destructure a nested pattern, Some of a tuple whose middle is Some of event. It skips when the offset is unchanged, checks whether the report is due with is_none_or, and pushes an Emit with offset and max into scene_events.

```mermaid
stateDiagram-v2
[*] --> Resting
Resting --> Dragging : touch moves past slop
Dragging --> Gliding : touch lifts with speed
Gliding --> Resting : speed below rest
Dragging --> Resting : touch lifts still
```

## Touch and wheel
Lines: 180-274
scroll_touch matches on the event type string. On touch-down it records a ScrollTouch and whether the press began on a region that declares wheel or drag, which keeps its own gestures. On touch-move it takes the touch out of the Option with take, puts it back on each early return, and only engages once the finger travels past TAP_SLOP, defined elsewhere. Engaging cancels the pressed control and the hover, then the page follows the finger by scroll_by and the samples older than the fling window are dropped with retain. On touch-up or cancel the velocity comes from fling_speed when motion is allowed. It returns true when the event belonged to the page.

wheel is the public entry. It converts to packet units, and when the canvas declares wheelEvent and the topmost region wants the wheel, or wants the zoom wheel for a zoom gesture, it queues the event and returns true. Otherwise the wheel scrolls the page.

## The fling and use in the crate
Lines: 276-290
fling_speed takes a slice of time and y samples and the current time. It builds a filtered iterator, takes the first and last recent samples using next and next_back, and returns zero unless there are two that are apart in time. The result is the distance over seconds, positive down the page.

The frame module calls advance_scroll and reads page_scroll offset and velocity for the frame decision, and the pointer module hands touches here before treating them as taps.
