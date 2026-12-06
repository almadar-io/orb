## What this file is for
Lines: 1-35
This file draws the chat bar organism for the iOS shell's SwiftUI renderers: a bottom bar with a multi-line text field, a send button that changes with the agent status, an optional context badge, an edit focus chip and a status cluster. The tier comment says organisms are List, Form or ScrollView fragments.

ChatBarOrganismView is a View struct with props, onEvent and the theme read from the environment. Two State values keep local data: text, the draft message, and requestedPlaceholder, an optional prompt supplied by the host. Static constants hold event names such as ELEMENT_SELECTED, RETRY_GENERATION, PAUSE, STOP and RESUME. A static let belongs to the type, not to an instance.

requestToken reads the id of the focusRequest prop with a guard and optional chaining, converting a number to a string when needed. Computed properties give sendEvent (default CHAT_SEND), status (default idle) and trimmed text. The method send guards against an empty message, sends the event with a message payload built by eventEnvelope, then clears the text and the placeholder. Those helpers are defined elsewhere.

```mermaid
flowchart LR
A[text] --> B[trimmed]
B --> C[send]
C --> D[onEvent]
```

## Status buttons and keyboard handling
Lines: 37-85
jepaVariant maps a probability to success, warning or danger. action wraps ButtonRenderer for the buttons. The trailing property is a ViewBuilder that picks buttons by status: Retry on error, Pause and Cancel while running, Resume when paused, and otherwise a Send button that is disabled for an empty draft and whose closure calls send directly instead of forwarding the event.

contextBadge shows the context prop as a badge. The keyed function is generic over any View type, written with the generic parameter Content bounded by View. Inside, an availability check, if #available(iOS 17.0, *), enables onKeyPress for the Return key: Shift plus Return is ignored so it inserts a newline, and plain Return sends. Older systems get the content unchanged. This runtime check is how Swift handles APIs that exist only on newer operating systems.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Running : send
Running --> Paused : pause
Paused --> Running : resume
Running --> Error : failure
Error --> Running : retry
```

## The field, the chip and the cluster
Lines: 87-154
field builds a TextareaRenderer with the draft as its value, one row, a placeholder that prefers the host request, and a local change callback that copies the typed text out of nested optional dictionaries. It sets a custom environment value, almadarFieldFocusToken, so the host's focus request can focus the field, and uses onChange and onAppear to copy the prompt into requestedPlaceholder.

focusChip shows Editing and a label for the picked canvas element, with a clear button that sends ELEMENT_SELECTED with a null focus. Notice the if let with a comma, which unwraps two optionals in one condition.

cluster shows the running indicator or a spinner, the active gate name and a validity percentage badge formatted with String(format:), but only when a gate or a validity value exists.

## The body and the entry point
Lines: 156-202
body measures its own width with a State value and a GeometryReader in a background modifier, whose closure updates width on appear and on change. When the width is below the md breakpoint it stacks the field and the cluster vertically; otherwise it lays them in one row. A one-point border sits above, and the card colour fills behind.

ChatBarRenderer is a ViewBuilder function returning AnyView. Erasing the type lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.

```mermaid
flowchart LR
A[GeometryReader] --> B[width]
B -->|narrow| C[Stacked layout]
B -->|wide| D[Single row]
```
