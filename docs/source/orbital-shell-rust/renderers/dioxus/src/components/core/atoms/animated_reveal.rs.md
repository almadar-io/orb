## What this file is for
Lines: 1-15
This file renders the animated-reveal pattern: a wrapper that fades or slides its children into view when it scrolls into sight, when hovered, or when a manual flag is set. It also fires optional events to the program when the element enters, leaves or is first revealed.

The imports include the renderer trait, the event sink type, the core helpers, and Rc and RefCell for shared mutable state. A use of the visibility module is gated by a cfg attribute so that it exists only for the native build that is not wasm32. AnimatedRevealRenderer is a unit struct that implements the renderer trait at the end of the file.

## The RevealFrame component
Lines: 16-112
RevealFrame is a Dioxus component, written as a function with the component attribute. Its arguments are its props: strings and numbers for trigger, animation, duration, delay, easing and threshold, three optional event names, an optional EventSink and the children Element.

Local state uses use_signal for hovering and has_animated. A signal is a reactive cell: reading it inside a component subscribes the component, and setting it schedules a render. On native builds, use_visibility reports where the element is on screen and intersection computes whether it is visible and how much of it. On other targets the code assumes it is always visible, using cfg blocks with opposite conditions.

use_hook creates a shared pair of booleans in an Rc of RefCell that lives across renders. use_effect runs a closure after rendering, and the effect is marked dirty each render so it re-checks. It does nothing unless the trigger is scroll, and otherwise calls hit_visible and sets has_animated when a reveal happened.

active is a match on the trigger: manual follows the animate prop, hover follows the hover signal, and the default uses visibility or the once flag. A second match on the tuple of animation name and active gives the CSS state string for each pair, such as fade-up hidden or shown, and an empty string for unknown names. The final style adds transition properties. The rsx output is a div with mouse enter and leave handlers that only act in hover mode.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Shown : visible or hover
Shown --> Hidden : leave when not once
```

## Visibility events
Lines: 113-143
hit_visible compares the new intersection state with the previous pair held in the shared cell. When visibility changes, it calls the sink with the enter or leave event and an empty object payload. The sink is a callback, and call takes a tuple of the event name and a Value. When the element has been seen enough for the first time, it calls the reveal event and returns true so the caller records that the animation ran.

## The renderer
Lines: 144-174
render reads every prop with a default: trigger scroll, animation fade-up, duration 600 milliseconds, threshold 0.15 clamped to zero to one, once true. It renders each child through registry.render_spec inside rsx and then places a RevealFrame with all those values. Other code in the crate, defined elsewhere, registers this renderer by its pattern name animated-reveal.
