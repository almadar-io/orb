## What this file is for
Lines: 1-16
This file defines ModalSlotRenderer, an organism-tier Compose renderer that fills the modal slot of a page by wrapping its children in a ModalRenderer defined elsewhere. It mirrors the drawer slot renderer. Two private constants, MODAL_CLOSE_EVENT and MODAL_CANCEL_EVENT, hold the event names; const val is a compile time constant and private keeps it inside the file.

## Reading children and forwarding
Lines: 17-28
The children prop is read as raw, and the first child is the first array element or raw itself. forward is a lambda from an event name and an envelope to Unit. It reads a sourceTrait from the envelope; when present it merges it into the props, and then it calls onEvent with an envelope built from the props and the inner actionPayload. This keeps the origin trait of nested events intact.

```mermaid
flowchart LR
A[inner event] --> B[forward]
B --> C[sourceTrait kept]
C --> D[onEvent]
```

## Opening the modal
Lines: 29-47
Without children an empty Box is drawn. Otherwise ModalRenderer gets JSON built by almadarJson: isOpen true, a title from the props or the first child, a size defaulting to md, the close event name, the children and the sourceTrait. The trailing lambda forwards every inner event, and when the event is the close event it also sends CANCEL, so closing a modal counts as cancelling for the runtime.

```mermaid
sequenceDiagram
User->>ModalRenderer: close
ModalRenderer->>ModalSlotRenderer: CLOSE
ModalSlotRenderer->>onEvent: CLOSE
ModalSlotRenderer->>onEvent: CANCEL
```

The shell resolves this renderer by pattern name. ModalRenderer, almadarTrait and eventEnvelope are defined elsewhere in the package.
