## What this file is for
Lines: 1-36
This file defines PopoverRenderer, a floating panel anchored to a trigger. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. It imports Popup and PopupProperties from Compose, which draw content in a separate window above the screen.

The function reads the palette and the position prop. The open state is controlled or uncontrolled: internal is local remembered state, and open takes the open prop if the program set it, otherwise the internal value. That is the controlled versus uncontrolled component idea, here written with an if expression and a null check on the key. content is the node to show. A when over the position turns top, left, right or the default bottom into an Alignment constant.

```mermaid
flowchart LR
A[open prop] --> C[open]
B[internal state] --> C
```

## Trigger and popup
Lines: 37-61
The outer Box is labelled for accessibility, and the inner Box is clickable with a button role and toggles internal. The children of the pattern form the trigger. Each child that is an object is rewritten with merging to add a local action and a local flag, so a button inside the trigger only toggles the popover. The trailing lambda passed to RenderChild ignores both parameters and flips internal.

When open, a Popup is created with the chosen alignment, a dismiss request that sets internal to false, and focusable properties so back presses and outside taps close it. Inside, a Surface with a card color, border and shadow elevation holds the content drawn through AlmadarNode, with a maximum width and padding. The enter animation comes from almadarSurfaceEnter and verificationWindowRoot marks the window for tests.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : tap trigger
Open --> Closed : tap trigger
Open --> Closed : dismiss
```

The renderer registry of the shell maps the popover pattern to this function.
