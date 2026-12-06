## What this file is for
Lines: 1-16
This file defines ToastSlotRenderer, an organism-tier Compose renderer that fills the toast slot of a page and turns its child into a notification. Two private constants, TOAST_DISMISS_EVENT and TOAST_CLOSE_EVENT, name the events used when a toast goes away. It has the usual props, Modifier and onEvent signature.

## Finding the message
Lines: 17-32
The children prop is read, and the child is the first element for an array or the value itself, chosen with a when with a subject and an is check. The message is then read with another when: the text of a primitive, the message field of an object, or an empty string. The smart cast after is lets the code use the type's members directly without a manual cast.

```mermaid
flowchart LR
A[children] --> B[child]
B --> C[message text]
```

## Choosing what to draw
Lines: 33-53
Three cases follow. With no child an empty Box is drawn. If the message is empty and the child is an object, the child is a custom node and RenderChild draws it as is. Otherwise NotificationRenderer is called with JSON built by almadarJson: a variant from the props or the child, defaulting to info, a title, a message defaulting to Notification, a duration of 5000 milliseconds by default, the dismiss event name and the source trait.

The trailing lambda handles events from the notification: it forwards each one with an envelope from the props, and when the event is DISMISS it also sends CLOSE, so that the runtime can close the slot. The auto dismissal after the duration is done by NotificationRenderer, which is defined elsewhere.

```mermaid
sequenceDiagram
NotificationRenderer->>ToastSlotRenderer: DISMISS
ToastSlotRenderer->>onEvent: DISMISS
ToastSlotRenderer->>onEvent: CLOSE
```

The shell resolves this renderer by pattern name, and eventEnvelope and almadarTrait are defined in sibling files.
