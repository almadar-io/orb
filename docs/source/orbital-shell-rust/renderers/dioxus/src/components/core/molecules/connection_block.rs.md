## What this file is for
Lines: 1-27
This file renders the connection-block pattern, a green callout with a link icon, a title and markdown text. It mirrors the web ConnectionBlock molecule and sits in the core molecules folder of the Dioxus renderer crate. ConnectionBlockRenderer is a unit struct with a NAME constant and a DioxusPatternRenderer impl.

## Building the specs
Lines: 28-74
The render method reads the content text and builds the class with cn, joining fixed classes with the className prop, trimmed with trim so stray spaces do not matter. Then it builds several specs with pattern_spec, defined elsewhere: an icon, a title typography spec whose text comes from crate::i18n::t, a markdown-content spec with the content, a box for the title and markdown, and an hstack that places the icon beside the box. The file draws no elements itself. It builds a tree of values that the registry can render, so styling and accessibility come from those patterns.

```mermaid
flowchart LR
A[content] --> B[markdown spec]
C[title key] --> D[title spec]
B --> E[body box]
D --> E
E --> F[row hstack]
```

## Final box
Lines: 75-86
The outer box fields hold the class and the row. A loop over the keys id, aria-label and role copies each one from the props if it is present. Copying a fixed list of keys avoids passing unknown attributes through. The registry renders the box spec and returns the Element.

Other lesson pages may use this block, and the registry, defined elsewhere, selects it for connection-block specs.

```mermaid
sequenceDiagram
participant R as Renderer
participant G as Registry
R->>G: box spec with row
G-->>R: Element
```
