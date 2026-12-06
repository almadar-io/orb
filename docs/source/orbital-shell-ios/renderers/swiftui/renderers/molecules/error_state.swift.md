## What this file is for
Lines: 1-35
This file draws an error state on iOS: a centered error icon, a title, a message and an optional retry button. The chart, code block and document viewer molecules in the same folder reuse it. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ErrorStateMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the title, which defaults to Something went wrong, the message, which falls back to the description prop and then to An error occurred through nested default arguments, and the retry event name. A VStack shows an alert icon with an error-tinted circular background, made by padding, a background color at ten percent opacity and a clip to a Circle, then the title and a muted message, both centered.

```mermaid
flowchart LR
A[title] --> D[ErrorState]
B[message] --> D
C[retryEvent] --> E[Retry button]
E --> D
```

## Retry and the entry point
Lines: 22-44
When a retry event is set, a secondary ButtonRenderer child with the label Retry is drawn, with the retry event as its action, so pressing it sends the event to the kernel, which decides what to reload. The container fills the width, has large vertical padding from the theme spacing, and groups its children for accessibility. ErrorStateRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant B as Retry button
participant K as onEvent
U->>B: tap
B->>K: retryEvent
```
