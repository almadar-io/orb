## What this file is for
Lines: 1-1
This tiny file declares one type used by the kernel client's clock. It sits in the web renderer's lib folder and has no imports and no runtime code, so it adds nothing to a bundle.

## The FrameScheduler type
Lines: 1-2
FrameScheduler is a type alias for a function. It takes a callback that receives the current time in milliseconds and returns a cancel function. The doc comment says it requests the next frame, and that requestAnimationFrame is the scheduler where the host has one. A type alias names a shape without creating a value, and a function that returns a function lets the caller undo the request without knowing the handle type.

```mermaid
flowchart LR
A[FrameScheduler] --> B[callback]
A --> C[cancel function]
```

## How the crate uses it
Lines: 3-3
The kernel client imports this type for its startFrames method and for its default scheduler, both defined in kernel-client.ts. A host without requestAnimationFrame can pass its own scheduler of this shape. The lazy wrapper in kernel-client-lazy.ts passes the argument through unchanged.

```mermaid
flowchart LR
A[FrameScheduler] --> B[startFrames]
A --> C[defaultFrameScheduler]
```
