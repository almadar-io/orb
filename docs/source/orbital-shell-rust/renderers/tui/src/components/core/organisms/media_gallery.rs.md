## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the media-gallery pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

MediaGalleryRenderer is a unit struct with an associated constant NAME of media-gallery. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Choosing the items
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. In render, a block expression reads the items array and, when it is empty, reads images instead. The block owns a mutable local i and returns it, so the outer binding is immutable.

```mermaid
flowchart LR
A[items key] --> C[items]
B[images key] -->|if empty| C
```

## One line per item
Lines: 41-58
The items are iterated by reference. A closure maps each one to a Line holding the text in square brackets. The text comes from an Option chain: the item as an object, then the caption key, and if that is missing, or_else tries the src key. Then the value is read as a string, with the default Image. Because get returns an Option, or_else lets the code try a second key without a match. The lines are collected into a Vec and drawn in a bordered Paragraph. The terminal cannot show images, so each one appears as a bracketed caption.

```mermaid
sequenceDiagram
participant R as Registry
participant M as MediaGalleryRenderer
participant F as Frame
R->>M: render with items
M->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 58-58
The registry finds the renderer by pattern name and calls render. That wiring is defined elsewhere in the crate.
