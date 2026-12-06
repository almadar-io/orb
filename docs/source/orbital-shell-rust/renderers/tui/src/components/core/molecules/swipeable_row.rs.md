## What this file is for
Lines: 1-17
This is a generated terminal renderer for the swipeable-row pattern. The header comments name the generator script, so edits go there. The file belongs to the molecules folder of the TUI renderer's core components in the Rust shell.

SwipeableRowRenderer is a unit struct, meaning it has no fields. Its associated constant NAME holds swipeable-row. The imports are the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-39
The impl of PatternRenderer returns NAME from pattern_name and draws in render. A terminal has no swipe gesture, so the renderer shows only the row's label. It imports Line and Paragraph locally, reads label with get_string_or and an empty default, and renders a Paragraph with no border at the given area. get_string_or returns an owned String, and Line::from converts it, moving the string into the line.

```mermaid
flowchart LR
A[props label] --> B[Line]
B --> C[Paragraph]
C --> D[Frame]
```

## How the crate uses it
Lines: 39-39
The renderer registry matches patterns by name and calls render. That code is in other files and is not shown here.

```mermaid
sequenceDiagram
participant R as Registry
participant S as SwipeableRowRenderer
R->>S: pattern_name
S->>R: swipeable-row
R->>S: render
```
