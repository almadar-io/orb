## What this file is for
Lines: 1-34
This file defines IconButtonRenderer, a button that shows only an icon. It is a molecule in the Android shell and does not draw anything itself: it translates its props into props for ButtonRenderer, defined elsewhere, and delegates to it. The signature is the common one of props, modifier and onEvent.

The function reads action and href. The route is computed with an if and else if chain used as an expression: the action when set, the constant NAVIGATE_EVENT when only an href exists, and an empty string otherwise. The payload is the declared actionPayload object, or, through the Elvis operator, a small object with href and url when there is no action but a link exists, or null. The Elvis operator supplies the fallback only when the left side is null.

ButtonRenderer then receives a JSON object built by almadarJson. It maps icon to leftIcon, label to aria-label so the button is still described for screen readers, and variant and size with defaults ghost and sm. It also forwards disabled, isLoading, the computed action and payload, and the source trait from almadarTrait. The incoming modifier and onEvent pass through unchanged.

```mermaid
flowchart LR
A[IconButtonRenderer] --> B[route and payload]
B --> C[ButtonRenderer]
C --> D[onEvent]
```

The shell's renderer registry maps the icon button pattern to this function.
