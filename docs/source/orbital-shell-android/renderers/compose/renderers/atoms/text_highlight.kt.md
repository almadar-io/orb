## What this file is for
Lines: 1-25
text_highlight.kt defines TextHighlightRenderer, the Compose function for the text-highlight pattern, a block that marks a passage as a note or a highlight, can be active, tapped or hovered, and holds its text as children. It is in generated.patterns.core under atoms. Imports add border, clickable, Role and the semantics selected helper. The signature is the shared one.

## Props and payload
Lines: 26-34
The function reads the palette, the highlightType, the isActive flag, the action, a hover event, an annotationId and the children. accent is the warning color for the note type and the primary color otherwise. payload is a JsonObject built from a map with the annotationId when present and an empty map otherwise, which keeps the envelope free of empty keys.

## Interaction modifiers
Lines: 35-45
interactive is a var Modifier that starts with a semantics block setting selected to the active flag, so accessibility services know which highlight is current. If an action exists, it adds clickable with the Button role that sends the action with eventEnvelope and the payload, plus a verification tag. If a hover event exists, it adds almadarHover, which AtomKit.kt builds from a press gesture, and its callback sends the hover event with the payload plus a hovered boolean, merged using the plus operator on maps.

```mermaid
flowchart LR
A[isActive] --> B[selected semantics]
C[action] --> D[clickable]
E[hoverEvent] --> F[hover]
B --> G[interactive modifier]
D --> G
F --> G
```

## Drawing
Lines: 46-56
A Surface is tinted with ten percent of the accent when active and the card color otherwise, with a heavy accent border when active and none otherwise. A Column with the interactive modifier draws the children through RenderChild and ends with a HorizontalDivider in the accent color and heavy thickness, which gives the underline look of a highlighted line.

```mermaid
stateDiagram-v2
[*] --> Inactive
Inactive --> Active : isActive true
Active --> Inactive : isActive false
```

The registry maps text-highlight here. AlmadarInlineText in AtomKit.kt handles the other kind of highlight, ranges inside one text string, and this atom handles whole blocks.
