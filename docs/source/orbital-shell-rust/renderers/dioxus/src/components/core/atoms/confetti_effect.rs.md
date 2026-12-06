## What this file is for
Lines: 1-21
This file renders the confetti-effect pattern, a short burst of coloured squares drawn in an SVG when a trigger turns on. It sits among the atom renderers of the Dioxus shell. The timer helper animate is imported only under a cfg for native builds, because only native has the timer module.

ConfettiEffectRenderer is a unit struct. ConfettiProps derives Props, Clone and PartialEq and carries one Value, which is the whole props object of the pattern. Dioxus compares props to decide whether to re-render.

## State and the trigger edge
Lines: 22-52
Confetti is a component written as a function. It reads the trigger, a duration and a particle count with defaults, clamping negatives to zero before casting to unsigned types with as.

use_hook creates a shared flag in an Rc of RefCell that stores the previous trigger value across renders. Two signals hold the animation progress as an Option of f64 and a generation counter. A rising edge is detected by comparing the trigger with the stored previous value. On a rising edge, the generation is incremented with saturating_add, using peek so the read does not subscribe the component, and the progress is set to zero.

On native builds, spawn starts an async task that calls animate for the duration. The callback receives the fraction of time elapsed and returns false to stop when the generation has moved on, so an older animation cannot overwrite a newer one. When the task ends and its generation is still current, the progress is cleared. Without the native feature the progress is cleared at once, so nothing is drawn.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Running : trigger rises
Running --> Running : new generation
Running --> Idle : animation ends
```

## Drawing the particles
Lines: 53-73
A let else returns an empty element when no progress exists. A fixed array of five colours is used. The opacity falls as the fraction rises. The rsx macro makes an svg with a view box and a for loop over the particle count. Each particle gets an angle derived from its index by integer arithmetic with modulo, a distance, a position that moves outward with the fraction and falls with a squared term for gravity, and a colour chosen by index modulo the colour count. No random numbers are used, so the picture is deterministic for a given count.

## The renderer
Lines: 74-89
The DioxusPatternRenderer implementation returns confetti-effect as its name and renders the Confetti component with a clone of the props. The registry, defined elsewhere, uses it for programs that name this pattern.
