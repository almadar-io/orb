## What this file is for
Lines: 1-10
This file draws the modal slot organism for the iOS shell's SwiftUI renderers. A slot is a named place where the runtime mounts overlay content; this one wraps the content in a titled dialog card with a close button. The tier comment says organisms are List, Form or ScrollView fragments.

ModalSlotOrganismView is a View struct that conforms to the View protocol, so it supplies a body. It holds props, an onEvent closure that reports an event name and optional payload to the runtime, and the theme read from the environment with the Environment property wrapper.

## The header and its close button
Lines: 11-31
body defines the event names CLOSE and CANCEL as local constants and reads the children with props.children(), a helper defined elsewhere. The title is the title prop, falling back to the first child's title, then to an empty string, using optional chaining and the nil-coalescing operator. Nothing is drawn when there are no children, because the whole card sits inside if !children.isEmpty.

The header is an HStack with the title in h5 text and a ghost ButtonRenderer with an x icon and the label Close. The button's closure ignores the event it receives and sends both CLOSE and CANCEL upward, each with an envelope from eventEnvelope. Sending both names lets programs listen for either. Dialog padding comes from a density token, and a divider follows.

```mermaid
sequenceDiagram
participant User
participant Slot
participant Runtime
User->>Slot: tap Close
Slot->>Runtime: CLOSE
Slot->>Runtime: CANCEL
```

## The content and the card
Lines: 32-50
When isLoading is true the content is a skeleton. Otherwise AtomChildren renders the children inside a VStack with padding. The helper AtomChildren is defined elsewhere.

The card gets a background, a rounded clip, a border overlay, a dialog elevation shadow, an accessibility container and the title as its accessibility label. Every size and colour comes from the theme, and the slot itself does not position the dialog or add the scrim, which belongs to the host that mounts slots.

```mermaid
flowchart LR
A[children] --> B[Title and close]
A --> C[Body or skeleton]
B --> D[Dialog card]
C --> D
```

## How the rest of the crate uses it
Lines: 52-59
ModalSlotRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere keep every renderer under one signature of props, optional modifier and onEvent, and look this one up for the modal slot. The drawer slot in a sibling file follows the same CLOSE and CANCEL convention.
