## What this file is for
Lines: 1-17
This is a generated terminal renderer for the timeline pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

TimelineRenderer is a unit struct with an associated constant NAME of timeline. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Choosing the items
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. In render, a block expression reads the items array and, when it is empty, reads events instead. The block owns a mutable local i and returns it, so the outer binding is immutable.

```mermaid
flowchart LR
A[items key] --> C[items]
B[events key] -->|if empty| C
```

## One line per entry
Lines: 41-58
The items are iterated by reference. A closure maps each one to a Line with a filled circle and a text. The text comes from an Option chain: the item as an object, then the title key, and when missing, or_else tries the label key. It is read as a string, with an empty default. The lines are collected into a Vec and drawn in a bordered Paragraph. The or_else call takes a closure and runs it only if the first lookup returned None, so the label lookup costs nothing when a title exists.

```mermaid
sequenceDiagram
participant R as Registry
participant T as TimelineRenderer
participant F as Frame
R->>T: render with items
T->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 58-58
The registry finds the renderer by pattern name and calls render. That wiring is defined elsewhere in the crate.
