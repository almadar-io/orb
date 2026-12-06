## What this file is for
Lines: 1-23
dialogue_bubble.kt defines DialogueBubbleRenderer, the Compose function for the dialogue-bubble pattern: a speech box for games and stories, with a speaker portrait, a name and text that can be revealed a few characters at a time. It is in generated.patterns.core under atoms, with imports for background, border, clip and FontWeight, and the shared renderer signature.

## Props and the typewriter count
Lines: 24-36
The function reads the palette, the speaker and the full text. revealed is the revealedChars prop, defaulting to the text length, and coerceIn clamps it between zero and the length so a bad value can never slice out of range. top is true when position is top. The ring color for the portrait comes from a when on mood: happy is success, concerned is info, angry is error and anything else is warning.

The shape is the container corner with one corner made flat through the flat argument of almadarShape, with an AlmadarFlatCorner enum value that points the bubble tail toward the speaker: bottom left for a bubble on top, top left otherwise. The portrait size is three times the default icon size.

```mermaid
flowchart LR
A[mood] --> B[ring color]
C[position] --> D[flat corner]
E[revealedChars] --> F[visible text]
```

## Layout
Lines: 37-64
A Surface fills the width with a label that joins the speaker and the full text, so a screen reader hears everything even when only part is revealed. The fill is the background color at eighty percent opacity.

A Row holds two parts. The portrait is a Box with a heavy border in the mood color, padded and clipped to a large shape, filled with the muted color, showing the first letter of the speaker in uppercase. The text column has weight 1 to take the remaining width. It shows the speaker name in bold and the warning color when present, then the text from index zero to revealed using substring.

```mermaid
sequenceDiagram
participant Host
participant Bubble
Host->>Bubble: revealedChars grows
Bubble->>Bubble: substring of text
```

The animation of revealedChars is not in this file: a host or another pattern updates the prop and this atom only draws the current slice. The registry maps dialogue-bubble here.
