## What this file is for
Lines: 1-26
This file renders the switch pattern as a button with role switch and a thumb span, mirroring the web Switch component named in the header comment. It sits in the core atoms folder of the Dioxus renderer crate.

SwitchRenderer is a unit struct with a NAME constant. A static NEXT_SWITCH_ID of type AtomicUsize is a process-wide counter. An atomic integer can be changed safely from many threads without a lock, and fetch_add with Ordering::Relaxed bumps it with no ordering guarantees beyond the increment itself, which is enough for unique ids.

SwitchBodyProps derives Props, Clone and PartialEq. Dioxus components take a props struct, and PartialEq lets the framework skip re-rendering when the props did not change. It holds the props Value and an optional EventSink, the channel the renderer uses to send events back to the runtime.

## From renderer to component
Lines: 27-50
The render method does very little: it returns an rsx block that mounts a SwitchBody component with a clone of the props and the view's sink. This split exists because a pattern renderer is a plain method, while hooks like use_signal only work inside a component function.

SwitchBody is marked allow non_snake_case because Dioxus components are named in CamelCase. use_hook runs its closure once per component instance and keeps the result, so each switch draws one id from the counter. The checked prop is read as an Option: if present the switch is controlled, meaning the caller owns the state. Otherwise use_signal creates internal state seeded from defaultChecked. A signal is a reactive cell; reading it inside rendering subscribes the component to changes.

```mermaid
flowchart LR
A[SwitchRenderer] --> B[SwitchBody]
B --> C[controlled prop]
B --> D[internal signal]
C --> E[is checked]
D --> E
```

## Classes, attributes and the toggle closure
Lines: 51-105
The label, id, name and disabled values are read with default-giving helpers, and Option filter drops empty strings. Class strings are assembled with cn, which joins fragments, and the checked and disabled flags pick different fragments with plain if expressions.

passthrough_attrs collects extra attributes from the props, and a filter with the matches macro removes role and aria-checked so callers cannot override the accessibility roles the file sets itself.

The toggle closure is declared with move, which transfers ownership of captured values into it. It returns early when disabled, flips the state only when uncontrolled, then sends events through the sink. Pattern matching with if let on a tuple of two Options runs the body only when both the sink and the event name exist. One event carries the checked boolean under the onChange name, another goes out under the action name with an optional actionPayload object merged in.

```mermaid
sequenceDiagram
participant U as User
participant B as Button
participant S as EventSink
U->>B: click
B->>B: flip state if uncontrolled
B->>S: onChange with checked
B->>S: action with checked
```

## Markup and use
Lines: 106-129
The final rsx builds a div holding the button with the thumb span, and a label element only when label text exists; the label points at the button by id so clicking it focuses the switch. The attrs spread comes after the explicit attributes. The registry, defined elsewhere, picks this renderer when a spec names switch.
