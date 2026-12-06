## What this file is for
Lines: 1-11
This file renders the quiz block molecule, a question with a collapsible answer. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

QuizBlockMoleculeView is a struct conforming to View with props, onEvent, the theme from the environment and a State boolean named revealed that starts false.

## The body
Lines: 12-34
A VStack holds a header row with a help-circle icon and the question in medium weight. When revealed is true, a divider and the answer text follow, indented with a padding token. A ghost ButtonRenderer below toggles the state. Its label reads Show answer or Hide answer, its right icon points down or up, and its action is the local event marker with local set to true, so the click is handled inside the shell. Its closure calls revealed.toggle.

The stack stretches to full width, gets a surface treatment from atomSurface and is grouped for accessibility. Nothing is sent to the runtime, so the quiz state lives only on the device.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : toggle
Revealed --> Hidden : toggle
```

## The public renderer
Lines: 36-43
QuizBlockRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.

```mermaid
flowchart LR
A[Question] --> B[Toggle button]
B --> C[Answer]
```
