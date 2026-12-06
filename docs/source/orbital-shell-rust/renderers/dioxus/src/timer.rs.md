## What this file is for
Lines: 1-44
This small crate-private module gives the renderer timing tools for animation. It uses web_time::Instant, which works on both native and web targets, and dioxus_sdk_time for sleeping.

FRAME_INTERVAL is a constant Duration of sixteen milliseconds, about sixty frames per second. animate is an async function that takes a duration and a closure called frame. The parameter type impl FnMut(f64) -> bool means any closure that may change its captured state, takes progress between zero and one, and returns whether to continue. A zero duration calls frame with one and returns. Otherwise it loops: it computes progress from elapsed time divided by the duration, capped at one, calls the closure, stops when the closure returns false or progress reaches one, and awaits a Delay between frames.

ease_out_cubic clamps progress and returns one minus the cube of the remaining distance, so motion starts fast and slows. Delay is a unit struct whose async new function just awaits the SDK sleep. A test checks the endpoints and that the curve is above the line at one half and increasing.

```mermaid
flowchart LR
A[animate] --> B[frame closure]
A --> C[Delay]
D[ease_out_cubic] --> B
```

The lib.rs file declares this module pub(crate), and the game scene component uses Delay for its sixteen millisecond event loop. Other renderers use animate for transitions.
