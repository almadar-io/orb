## What this file is for
Lines: 1-24

This file renders the previous and next links at the bottom of a documentation page on Android. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

DocPaginationRenderer reads the theme palette and two optional objects, prev and next, using jsonObject, which gives null when the field is missing. A local composable lambda named link takes a target object that may be null, a flag for forward and a Modifier slot. Storing a composable in a variable with its own type annotation lets the function call it twice, for each side, with different arguments.

## One link card
Lines: 25-53

When the target is null, link draws a Spacer that occupies the slot, so the other link keeps its half of the row. Otherwise it reads the target's href and draws a Material Surface with a medium shape, card colors and a border. Its click handler has the Button role and sends the shared NAVIGATE_EVENT constant, defined elsewhere, with the href as both href and url fields in the envelope.

Inside, a Row aligns to the end when forward and to the start otherwise. A left arrow glyph is drawn first for the previous side and a right arrow last for the next side. A Column holds an optional small category text and the label, with right or left alignment. The weight call with fill set to false lets the text take only the space it needs, so the arrow stays next to it.

```mermaid
flowchart LR
A[prev object] --> C[link lambda]
B[next object] --> C
C --> D[Surface card]
C --> E[Spacer]
```

## The row
Lines: 54-62

If both are missing, only an empty Box is drawn. Otherwise a Row of minimum intrinsic height places the two links, each with weight one and filling the height, so both cards match in height. The Row carries a landmark role for accessibility.

```mermaid
sequenceDiagram
User->>Surface: tap link
Surface->>onEvent: NAVIGATE_EVENT with href
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
