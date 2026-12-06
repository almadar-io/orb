## What this file is for
Lines: 1-10
This file renders the dialogue-bubble pattern, a speech panel with an optional portrait, speaker name and text, for game and story screens. It is in the atoms tier of the iOS SwiftUI renderers. DialogueBubbleAtomView holds props and onEvent and reads the theme.

## The body
Lines: 11-43
The body reads the speaker, the full text, and an optional revealedChars integer. The shown text uses Optional map: when revealedChars exists it takes that many characters with prefix, never below zero, otherwise the full text. This supports a typewriter effect driven from outside.

An HStack aligned to the top holds the portrait, if any, then a VStack with the speaker in bold warning color and the shown text. A Spacer pushes content left. The portrait is an AsyncImage with a muted placeholder, clipped to a circle with a border colored by the mood. Modifiers pad the whole bubble, fill it with the background color at 0.8 opacity and clip it to a container shape.

Accessibility combines the children and reads the full text with the speaker name in front, even while the visible text is only partly revealed, so assistive tech gets the whole line.

```mermaid
flowchart LR
A[DialogueBubbleAtomView] --> B[portrait]
A --> C[speaker]
A --> D[shown text]
```

## Mood color
Lines: 45-52
The private function moodColor switches on the mood prop, defaulting to neutral. Happy gives the success color, concerned gives info, angry gives error, and everything else gives warning. These are theme colors, so the bubble follows the active theme.

```mermaid
stateDiagram-v2
[*] --> neutral
neutral --> happy : mood happy
neutral --> concerned : mood concerned
neutral --> angry : mood angry
```

## The renderer
Lines: 55-62
DialogueBubbleRenderer wraps the atom in AnyView, and CorePatternRegistry stores it under dialogue-bubble.
