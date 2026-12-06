## What this file is for
Lines: 1-26
This file defines useLongPress, a hook that fires a callback after the pointer is held for a set time. The header says the hold is cancelled by pointer movement beyond a threshold, and that components route the result through the event bus. The hook itself never touches the bus; the caller's callback does.

LongPressOptions has a duration in milliseconds, default 500, and a move tolerance in pixels, default 10. LongPressHandlers is what the hook returns: four pointer event handlers, pointer down, move, up and cancel, plus an isPressed boolean. The file imports useCallback and useRef from React and the React type namespace.

## Refs for timer state
Lines: 28-37
The function takes the callback and options with an empty object as default, then destructures with defaults. It stores four things in refs: the timer handle typed as ReturnType of setTimeout, which works in both browser and Node typings, the start position, a pressed flag and a fired flag. Refs are used so that changing them does not re-render and so event handlers see current values.

## Cancel and pointer down
Lines: 39-57
cancel clears the timer if there is one, sets the handle to null and clears the pressed flag. onPointerDown resets the fired flag, records the client position, sets pressed and starts a setTimeout. When it fires, it marks fired, clears pressed and calls onLongPress. The callback lists duration and onLongPress as dependencies, so a changed callback gives a new handler.

Note that firedRef is written but never read in this file.

## Movement and release
Lines: 59-74
onPointerMove does nothing unless a press is active. It computes the distance from the start with the Pythagorean formula, and cancels if it is over the threshold. onPointerUp and onPointerCancel both call cancel. Pointer events unify mouse, touch and pen, so one set of handlers serves all three.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Holding : onPointerDown
Holding --> Fired : timer elapsed
Holding --> Idle : move or release
Fired --> Idle : onPointerDown
```

## The return value
Lines: 76-83
The hook returns the four handlers and isPressed read from the ref at render time. Because the ref does not cause a render, the value is only fresh when something else re-renders, so it may lag the real state. Callers spread the handlers onto an element. Which components use this is defined elsewhere.
