## What this file is for
Lines: 1-39
This file defines useSwipeGesture, a hook that detects horizontal and vertical swipes on an element using pointer events. The header says results are reported through callbacks that components route to the event bus. The hook itself does not use the bus.

SwipeGestureOptions has a distance threshold, default 50 pixels, a velocity threshold, default 0.3 pixels per millisecond, and a preventDefault flag. SwipeGestureResult is a set of four optional callbacks named for the directions. It is named Result but is used as the callbacks input. SwipeHandlers is what the hook returns: four pointer handlers, an offsetX for animation and an isSwiping flag. The type import of React sits after the interfaces that use it; imports are hoisted, so the order does not matter to the compiler.

## Tracking state in refs
Lines: 41-64
The hook takes callbacks and options and destructures defaults. Seven refs hold the start position, start time, current x, a tracking flag, the offset and the swiping flag, so changes do not trigger renders. onPointerDown records the start position and time with Date.now, turns tracking on, clears the swipe state, and calls setPointerCapture on the target through optional call syntax, which skips the call if the method is missing. Pointer capture makes later move events go to this element even if the pointer leaves it. The cast of the target to HTMLElement is an assertion.

## Moving
Lines: 66-79
onPointerMove returns if not tracking. If preventDefault was requested it prevents the default. It computes dx and dy from the start. When the horizontal distance is more than 10 pixels and larger than the vertical distance, it marks swiping and stores dx as the offset, so horizontal movement dominates.

## Releasing
Lines: 81-106
onPointerUp stops tracking, computes dx, dy, elapsed time and velocity as the absolute dx divided by the larger of elapsed and 1, which avoids division by zero. It resets the offset and swiping flag. It returns without a callback only when the distance is under the threshold and the velocity is under its threshold, so a swipe qualifies if either is met, though the direction checks below still require the distance threshold.

The primary axis is whichever delta is larger. For horizontal, a negative dx beyond the threshold calls onSwipeLeft and a positive one calls onSwipeRight; vertical works the same with up and down. Optional chaining calls skip missing callbacks.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Tracking : onPointerDown
Tracking --> Tracking : onPointerMove
Tracking --> Idle : onPointerUp
Tracking --> Idle : onPointerCancel
```

## Cancel and the result
Lines: 108-122
onPointerCancel clears tracking and the offsets. The hook returns the four handlers with offsetX and isSwiping read from refs at render time. As in other gesture hooks, those two values update only when something else re-renders. Components elsewhere spread the handlers onto an element.
