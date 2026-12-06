## What this file is for
Lines: 1-24

This file renders the table of contents of a documentation page on Android, as a list of headings where the current one is marked. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

DocTocRenderer reads the theme palette, the items as JSON objects and the active id. The caller decides which heading is active; the renderer does not track scrolling.

## Drawing the entries
Lines: 25-44

A Column fills the width and has a landmark role with the label Table of contents. For each item the code reads its id, compares it with the active id, and builds an anchor href by putting a hash in front of the id. A Row indents items of level three or deeper with a spacing token and otherwise uses Dp.Hairline, which is a tiny constant that stands for no indent.

In each Row, a thin Box on the left draws a vertical bar the width of the heavy border token and the height of a compact row. Its background is the accent color when active and Color.Transparent otherwise, so every row keeps the same layout whether or not it is marked. Then an AlmadarButton fills the rest of the row with the heading label. It uses the secondary variant when active and ghost otherwise, and sends the shared NAVIGATE_EVENT constant, defined elsewhere, with the anchor as both href and url.

```mermaid
flowchart LR
A[items] --> B[Row per item]
B --> C[accent bar if active]
B --> D[AlmadarButton]
D --> E[NAVIGATE_EVENT]
```

```mermaid
sequenceDiagram
User->>AlmadarButton: tap heading
AlmadarButton->>onEvent: NAVIGATE_EVENT with hash href
```

The pattern registry, defined elsewhere, maps the pattern name to this function. The sidebar renderer in doc_sidebar.kt sends the same navigation event with a page href.
