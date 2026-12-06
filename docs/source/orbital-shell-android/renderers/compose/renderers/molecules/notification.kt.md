## What this file is for
Lines: 1-37
This file defines NotificationRenderer, a toast style message with a colored edge, an icon, a title, a message, an optional action and a close button. It is a molecule in the Android shell, with the usual signature of props, modifier and onEvent.

The function reads the variant, the dismiss event, the action event and label, a duration defaulting to 5000 milliseconds, and works out hasAction. almadarTone maps the variant to a tone with a solid color. The visible flag is state keyed on the message: var visible by remember(message) mutableStateOf(true), so a new message shows the toast again.

A LaunchedEffect keyed on visible, duration, hasAction and dismissEvent runs a coroutine. If the toast is visible, has a positive duration, has no action button and has a dismiss event, it waits with delay, hides itself and sends the dismiss event. A toast with an action stays until the user decides. LaunchedEffect cancels and restarts when its keys change, which is how timers are tied to the lifecycle in Compose.

```mermaid
stateDiagram-v2
[*] --> Visible
Visible --> Hidden : timer elapsed
Visible --> Hidden : close tapped
```

## The toast layout
Lines: 38-71
When visible is true, an AlmadarPanel limited to a maximum width holds a Row. The leftmost Box is a thin bar filled with the tone color, stretched to full height with IntrinsicSize.Min. Next comes an icon chosen by a when over the variant: check, alert circle, alert triangle or info. A Column shows an optional title, the message and the optional action button. A badge and a close button follow.

The close button's callback hides the toast and sends the dismiss event when one exists. When there is no dismiss event the button is marked local, so it hides the toast without involving the runtime.

```mermaid
sequenceDiagram
participant Timer
participant Toast
participant Runtime
Timer->>Toast: delay elapsed
Toast->>Toast: visible false
Toast->>Runtime: onEvent dismissEvent
```

The renderer registry of the shell maps the notification pattern to this function.
