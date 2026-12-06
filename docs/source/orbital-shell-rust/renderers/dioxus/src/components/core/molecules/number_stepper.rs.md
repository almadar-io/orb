## What this file is for
Lines: 1-23
This file renders the number-stepper pattern, a minus button, a value and a plus button. Its comment says it mirrors the web NumberStepper.tsx. NumberStepperRenderer has an associated constant NAME, and two top level constants set the hold timing: LONG_PRESS_DELAY_MS is 400 and LONG_PRESS_INTERVAL_MS is 100. A const is inlined at compile time and needs a type.

```mermaid
flowchart LR
A[NumberStepperRenderer] --> B[Stepper component]
B --> C[emit]
B --> D[hold]
D --> E[held_step]
```

## The held_step function and props
Lines: 24-69
held_step is pub(crate), so only this crate can call it. It takes the current value, a delta, a step and optional min and max. It adds the delta, divides by the step, adds one half and floors, which snaps to the nearest multiple. It then clamps with min and max, using unwrap_or with infinity when a bound is missing. The last line, (clamped != current).then_some(clamped), returns Some only when the value moved, so a held button stops at a bound.

StepperProps carries the props, an owned view and the registry, deriving Props, Clone and PartialEq. js_number prints an integer without a decimal point when fract is zero, matching what JavaScript would show. The impl of DioxusPatternRenderer gives the name number-stepper and wraps the Stepper component in rsx.

## Reading props and the emit closure
Lines: 70-137
Stepper creates a signal named holding with use_signal. A signal is reactive state that re-renders the component when set. It picks classes by size with a match, and reads value, min, max, step and disabled. at_min and at_max use is_some_and on Option. The aria label chains or_else and unwrap_or_else to try aria-label, then label, then a translated default.

emit is a move closure. It uses let else, a form that binds both the sink and the action or returns early. It snaps and clamps the target, copies the action payload map, inserts value, and sends the action to the sink. Because the closure captures by move and is cloned later, it must only hold clonable values.

## Press and hold
Lines: 138-170
hold is the interesting part. holding is a counter. Each press adds one with wrapping_add, stores it as mine, and spawns an async task. spawn runs a future on the Dioxus runtime. The task waits the long press delay with Delay::new, then loops while holding still equals mine, asking held_step for the next value, emitting it, and waiting the interval. Pressing again or releasing changes the counter, which ends the old loop. This is a token pattern for cancelling without a handle. peek reads a signal without subscribing the component to it.

release bumps the counter the same way. The attrs filter drops role and aria-label with the matches macro.

```mermaid
sequenceDiagram
participant U as User
participant H as hold
participant T as async task
participant S as sink
U->>H: mouse down
H->>T: spawn with token
T->>S: step after delay
U->>H: mouse up
```

## The rsx and the tests
Lines: 171-327
The rsx is a div with role group holding two buttons and a span. Each button is disabled at its bound, has a translated aria label, and wires onclick for one step and onmousedown, onmouseup and onmouseleave for holding. The span has aria-live polite so the new value is announced.

The first test module checks held_step with assert_eq for stepping, stopping at a bound, and snapping before clamping. The second, dom_tests, runs only with the native feature off wasm. It builds a real DioxusDocument with a Blitz renderer, a thread local EVENTS list as the sink, and a one worker tokio runtime. It presses Increase for 750 ms and expects values 4, 5, 6, and a quick press must give exactly one step.

## How the crate uses it
Lines: 327-327
The registry registers the renderer under number-stepper. Delay comes from the crate timer module, and the view and registry types are defined elsewhere in the crate.
