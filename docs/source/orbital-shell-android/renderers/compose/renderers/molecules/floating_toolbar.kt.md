## What this file is for
Lines: 1-23
This file holds FloatingToolbarRenderer, the Compose renderer for the floating toolbar pattern. It is a molecule in the Android shell, so it groups smaller pieces and styles them from tokens. The signature is the common one: a JsonElement of props, a Modifier, and an onEvent callback.

The function reads an items array, keeping only JSON objects with mapNotNull, a position string defaulting to bottom-center, and extra child nodes through children(), a helper defined elsewhere. The top flag comes from startsWith.

```mermaid
flowchart LR
A[props] --> B[items]
A --> C[position]
A --> D[children]
```

## Choosing an alignment
Lines: 24-35
A when without a subject acts like an if-else chain: each branch is a boolean condition and the first true one wins. It maps the position suffix, left, right or anything else, plus the top flag, onto one of six Compose Alignment values. Because when is an expression, the result is assigned straight to alignment. The outer Box then fills the screen, adds padding and a label modifier, and uses contentAlignment to float the toolbar in the chosen corner. AlmadarPanel and a Row with spaced children form the toolbar body.

## Buttons and their events
Lines: 36-56
For each item the code reads an event and an action name and the declared payload. AlmadarButton is given the action, or the event when no action exists, as its route. Its callback lambda forwards the name to onEvent with an envelope built from the actionPayload, and if both action and event are set it also fires the plain event with the item id. Active items use the primary variant and others ghost. A button with neither action nor event is marked local, so it does nothing outside the UI.

After the buttons, a vertical divider is drawn only when both items and extra children exist, and each extra child is drawn through RenderChild, which is defined elsewhere and dispatches a child node to its own renderer.

```mermaid
sequenceDiagram
participant Button
participant Renderer
participant Runtime
Button->>Renderer: tap
Renderer->>Runtime: onEvent action
Renderer->>Runtime: onEvent event
```

The shell's renderer registry maps the floating toolbar pattern name to this function.
