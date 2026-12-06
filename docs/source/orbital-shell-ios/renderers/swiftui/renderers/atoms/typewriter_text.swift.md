## What this file is for
Lines: 1-12
This file renders the typewriter-text pattern, text that appears one character at a time. It is in the atoms tier of the iOS SwiftUI renderers. TypewriterTextAtomView holds props and onEvent, reads the theme and the reduce motion setting, and keeps a State integer called count, the number of characters shown.

## The body
Lines: 13-31
The body reads the full text. The shown text is the full text when motion is reduced, so those users get no animation, or its first count characters with prefix. A Text view uses the base font and foreground color, fills the width and has the full text as its accessibility label, so assistive tech reads everything at once.

The animation runs in a task modifier keyed by the full text, so it restarts when the text changes. It resets count, then computes a start delay and a step as nanoseconds from the startDelay and speed props, which are milliseconds, with the speed at least 1. It sleeps for the delay with try? await Task.sleep, where try? turns a thrown cancellation error into nil. A while loop then sleeps one step and adds one to count until all characters are shown or the task is cancelled. Task.isCancelled lets the loop end when the view goes away.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Typing : delay elapsed
Typing --> Typing : step adds a character
Typing --> Done : count reaches length
```

## The renderer
Lines: 34-41
TypewriterTextRenderer wraps the view in AnyView and CorePatternRegistry stores it under typewriter-text. DialogueBubbleAtomView handles a similar reveal in another way, by receiving revealedChars from outside.

```mermaid
flowchart LR
A[text and speed] --> B[task loop]
B --> C[count]
C --> D[prefix text]
```
