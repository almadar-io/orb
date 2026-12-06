## What this file is for
Lines: 1-18
This file defines useCamera, a hook that manages pan and zoom state for canvas rendering. It supplies mouse and pointer handlers and the conversion from screen coordinates to world coordinates. The state lives in refs, so panning mutates numbers without re-rendering React; the canvas redraws itself through a callback.

It begins with use client, imports useRef and useCallback and the CameraState type from the isometric types library. The exported constants MIN_ZOOM and MAX_ZOOM bound zoom. A comment explains the low floor of 0.05: it must sit below any auto fit zoom, or a zoom out gesture would snap in to the floor once and then stall.

## The result interface
Lines: 19-55
CameraResult, a non exported interface, lists what the hook returns. cameraRef and targetCameraRef are MutableRefObject types: the first holds x, y and zoom, and the second holds a target position for smooth centering or null. Several members are getter functions such as isDragging and dragDistance, which read refs at call time. The handlers include mouse and pointer variants, panBy for two finger pans, zoomAtPoint, screenToWorld and lerpToTarget.

```mermaid
flowchart LR
A[useCamera] --> B[cameraRef]
A --> C[handlers]
A --> D[screenToWorld]
A --> E[lerpToTarget]
```

## Panning handlers
Lines: 57-131
useCamera takes a partial initial state and creates the refs with nullish defaults. handleMouseDown starts a drag, resets the distance and records the position, and prevents default for middle and right buttons. handleMouseMove returns false when not dragging, otherwise computes the delta, accumulates drag distance, subtracts the delta from the camera position, cancels any centering target and calls the optional draw function. It returns true once the drag exceeds five pixels, which lets callers tell a click from a pan. handleWheel multiplies zoom by 0.9 or 1.1 and clamps it with Math.min and Math.max. The pointer handlers simply delegate to the mouse ones, because the fields they read exist on both event types. Each function is wrapped in useCallback with stable dependencies.

## Zoom and coordinate conversion
Lines: 126-189
panBy applies a delta directly. zoomAtPoint multiplies the zoom by a factor, clamps it, and, if it changed, shifts the camera so the world point under a screen point stays fixed; the comment gives the formula, inverted from screenToWorld, and the code uses the difference of reciprocal zooms. screenToWorld converts client coordinates by subtracting the canvas rectangle and applying the inverse camera transform around the viewport centre. lerpToTarget moves the camera a fraction t toward a target each call, snaps when within half a pixel, clears the target, and returns true while animating, for use in an animation loop.

```mermaid
sequenceDiagram
participant L as Animation loop
participant C as lerpToTarget
participant R as cameraRef
L->>C: call each frame
C->>R: move toward target
C-->>L: true while moving
```

## The returned object
Lines: 191-209
The hook returns the refs, small closures for the drag getters and all handlers. The canvas gesture hook in the neighbouring file supplies pointer and pinch input, and canvas renderers, defined elsewhere, consume the camera.
