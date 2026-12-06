## What this file is for
Lines: 1-16
This file defines DrawerSlotRenderer, an organism-tier Compose renderer that fills the drawer slot of a page by wrapping its children in a DrawerRenderer defined elsewhere. Two private constants, DRAWER_CLOSE_EVENT and DRAWER_CANCEL_EVENT, name the events used to close and cancel. A const val in Kotlin is a compile time constant, and private keeps it inside the file.

## Reading the children and forwarding events
Lines: 17-28
The children prop is read as raw, and the first child is the array's first element, or raw itself when it is not an array. forward is a lambda that takes an event name and an envelope. It reads a sourceTrait from the envelope, and if present merges it into the props, then calls onEvent with an envelope built from the props and the envelope's actionPayload. This keeps the origin of an event correct when it comes from a nested trait.

```mermaid
flowchart LR
A[inner event] --> B[forward]
B --> C[sourceTrait merged]
C --> D[onEvent]
```

## Opening the drawer
Lines: 29-48
With no children, an empty Box is drawn. Otherwise DrawerRenderer is called with JSON built by almadarJson: isOpen true, a title from props or the first child, a position defaulting to right, a width from the size prop, the close event name, the children and the sourceTrait. The trailing lambda receives each inner event: it forwards it, and when the name is the close event it also sends a cancel event with an envelope from the props. So a drawer close counts as a cancel for the runtime.

```mermaid
sequenceDiagram
User->>DrawerRenderer: press close
DrawerRenderer->>DrawerSlotRenderer: CLOSE
DrawerSlotRenderer->>onEvent: CLOSE
DrawerSlotRenderer->>onEvent: CANCEL
```

The shell resolves this renderer by pattern name. DrawerRenderer, almadarTrait and eventEnvelope are defined elsewhere in the package.
