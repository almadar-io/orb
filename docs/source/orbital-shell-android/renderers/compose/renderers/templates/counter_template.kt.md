## What this file is for
Lines: 1-36
This file defines CounterTemplateRenderer, a templates-tier Compose renderer that draws a counter with decrement, increment and reset controls. The tier comment says templates are content only. A private composable, CounterControl, comes first and draws one button. Private composables are visible only in this file.

CounterControl takes the parent props, an event name, a callback name, a label, an icon, a variant, a size, a disabled flag and onEvent. It calls AlmadarButton with an action that is the event, or the callback if the event is empty, or the local action if both are empty. Its click handler sends the event if it exists and then the callback if it exists, both with an envelope from the parent props. The button is local when neither is declared, so pressing it does nothing outside the device. The chain of ifEmpty calls is Kotlin's way to express a first non-empty choice.

```mermaid
flowchart LR
A[event] --> D[action choice]
B[callback] --> D
C[local action] --> D
D --> E[AlmadarButton]
```

## Reading the counter
Lines: 37-73
CounterTemplateRenderer draws only when the entity object exists. It reads the variant, with default standard, the size, and the count formatted by formatFieldValue. A when maps the size to a display text key, and the button size is the size for small and large and md otherwise. Six event props are read: increment, decrement and reset, each with an event and an optional callback with an on prefix. The title and showReset are read next.

Three composable lambdas build the controls. decrement and increment take a labelled flag and a tone; they use the entity's labels only when labelled, and pass the entity's disabled flags. reset draws a ghost rotate icon button only when showReset is true.

## Two layouts
Lines: 74-106
The minimal variant is a single Row: decrement, the large count and increment, centred. Other variants draw a centred Column limited by a breakpoint width, with a muted title, the count in the primary colour, an optional range text for the full variant, a Row with decrement and increment, and the reset button labelled Reset to 0 in the full variant.

The runtime owns the count; the entity holds it, and pressing the buttons sends events that change it.

```mermaid
sequenceDiagram
User->>Increment: tap
Increment->>onEvent: incrementEvent
Increment->>onEvent: onIncrement callback
Runtime->>Template: entity count updated
```

The shell resolves this renderer by pattern name. AlmadarColoredText and formatFieldValue are defined elsewhere in the package.
