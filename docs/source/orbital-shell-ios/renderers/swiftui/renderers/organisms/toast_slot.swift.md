## What this file is for
Lines: 1-9
This file draws the toast slot organism for the iOS shell's SwiftUI renderers. A slot is a named place where the runtime mounts overlay content; this one shows a transient notification. The tier comment says organisms are List, Form or ScrollView fragments.

ToastSlotOrganismView is a View struct with props, an onEvent closure and the theme read from the environment. The closure reports an event name and optional payload to the runtime.

## Dismissing
Lines: 11-16
The private method dismiss sends two events upward, DISMISS and CLOSE, each with an envelope from eventEnvelope, a helper defined elsewhere. Sending both names lets programs listen for either one, the same convention the modal and drawer slots use for CLOSE and CANCEL.

## Building the notification
Lines: 18-38
body takes the first child with props.children().first and the if let form: no children means nothing is drawn. The message is the child as a string or its message field, found with the nil-coalescing operator. If the message is empty and the child is a dictionary, the child is a full pattern node and is drawn with RenderChild, defined elsewhere. Otherwise a NotificationRenderer is built with child props: the message, a variant that falls back from the props to the child to info, the title, a duration of 5000 milliseconds by default and a dismissEvent. Its onEvent closure ignores what it receives and calls dismiss, so whatever the notification reports, the slot sends the two upward events.

```mermaid
sequenceDiagram
participant Notification
participant Slot
participant Runtime
Notification->>Slot: dismiss event
Slot->>Runtime: DISMISS
Slot->>Runtime: CLOSE
```

## How the rest of the crate uses it
Lines: 41-48
ToastSlotRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent, and look this one up for the toast slot.
