## What this file is for
Lines: 1-11
This file draws the drawer slot organism for the iOS shell's SwiftUI renderers. A slot is a named place where the runtime mounts overlay content; this one presents that content in a side drawer. The tier comment says organisms are List, Form or ScrollView fragments.

DrawerSlotOrganismView is a View struct that conforms to the View protocol, so it supplies a body. It holds props, an onEvent closure that reports an event name and optional payload to the runtime, and two private constants, closeKey and cancelKey, which name the events CLOSE and CANCEL. A let property is immutable once set.

## Building the drawer
Lines: 12-35
body reads the child nodes through props.children(), a helper defined on AnyCodable elsewhere. The statement if let first = children.first unwraps the optional first child: when there are no children, nothing is drawn. This is optional binding, the Swift way to handle a value that may be missing.

When a child exists the view returns a DrawerRenderer, passing child props built by AtomKit.child. They force the drawer open, take the title from the props or from the first child's own title, default the position to right, map the size prop to the width, pass all children through and name the close event as CLOSE.

```mermaid
flowchart LR
A[props] --> B[children]
B --> C[DrawerRenderer]
```

## Translating events
Lines: 25-33
The onEvent closure given to the drawer sits between the drawer and the runtime. When the drawer reports CLOSE, the slot sends two events upward: CLOSE and CANCEL, both with the envelope for these props. Sending both lets programs that listen for either name react to a dismissal. Any other event is forwarded with its own envelope, using the nil-coalescing operator to substitute an empty dictionary when none is present. The helper eventEnvelope is defined elsewhere.

```mermaid
sequenceDiagram
participant Drawer
participant Slot
participant Runtime
Drawer->>Slot: CLOSE
Slot->>Runtime: CLOSE
Slot->>Runtime: CANCEL
```

## How the rest of the crate uses it
Lines: 38-45
DrawerSlotRenderer is a ViewBuilder function that returns AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent, and look this one up for the drawer slot.
