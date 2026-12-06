## What this file is for
Lines: 1-31
This file detects pointer and touch gestures for canvas surfaces such as graph and isometric views. It owns the hard part, tracking pointers and two finger pinch, and hands application of pan and zoom to the consumer through callbacks, so each canvas can use its own coordinate convention. One pointer passes straight through to the consumer's own handlers; a second pointer takes over as a pinch and cancels any single pointer action. Pointer Events cover mouse, touch and pen, so this replaces mouse handlers and no dual path is needed.

The only import is useCallback and useRef from React. CanvasGestureCallbacks is an interface of six optional callbacks: pointer down, move and up for one pointer, onZoom with a factor and a canvas local centre, onPanDelta for the two finger pan and onMultiTouchStart for cancelling a started drag.

## Options and handlers
Lines: 33-63
UseCanvasGesturesOptions extends the callbacks with a canvas ref, an enabled flag and a wheel step. CanvasGestureHandlers lists five handlers to attach to the canvas. Notice that onWheel takes a native WheelEvent, not a React one, which suggests it is attached with addEventListener to be non passive so preventDefault works. PinchState keeps a distance and a centroid. localPoint converts client coordinates to canvas local ones using the bounding rectangle, and returns them unchanged without a canvas.

```mermaid
flowchart LR
A[pointers Map] --> B[computePinch]
B --> C[onZoom]
B --> D[onPanDelta]
```

## The hook
Lines: 65-133
useCanvasGestures destructures the options with defaults. Two refs hold a Map of active pointers by id and the running pinch baseline. Refs avoid re-rendering mid drag. computePinch takes the first two points, returns their distance with Math.hypot, falling back to 1 to avoid division by zero, and the midpoint.

handlePointerDown captures the pointer, stores its local point and, when exactly two pointers are down, tells the consumer a multi touch began and sets the baseline; with one, it forwards the event. handlePointerMove updates the stored point and, during a pinch, computes the zoom factor as the ratio of distances and the pan delta as the centroid movement, then replaces the baseline and returns. Otherwise it forwards the move, which gives the consumer hover and single pointer drags.

## Ending a gesture and the wheel
Lines: 135-181
endPointer removes the pointer, clears the pinch when fewer than two remain, and returns early when dropping from a pinch to one finger so the remaining finger does not jump. It fires pointer up only when all pointers are gone and the end was a real up, not a cancel. The up and cancel handlers call it with true and false. handleWheel prevents default, converts the position, and zooms by the wheel step or its inverse according to the sign of deltaY. The hook returns the five handlers.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Single : first pointer down
Single --> Pinch : second pointer down
Pinch --> Single : one pointer up
Single --> Idle : last pointer up
```

The camera hook in this folder provides panBy and zoomAtPoint, which canvases connect to these callbacks. The canvas components themselves are defined elsewhere.
