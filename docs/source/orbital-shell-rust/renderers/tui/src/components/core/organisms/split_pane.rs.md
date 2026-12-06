## What this file is for
Lines: 1-17
This is a generated terminal renderer for the split-pane pattern. The header comments name the generator script that writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

SplitPaneRenderer is a unit struct with no fields. Its associated constant NAME holds split-pane. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-39
The PatternRenderer impl returns NAME from pattern_name. The render method ignores its props, entity and context, and draws a bordered Paragraph with the fixed text Split Pane. It is a placeholder, so the terminal view does not divide the area.

```mermaid
flowchart LR
A[Fixed text] --> B[Paragraph]
B --> C[Bordered Block]
C --> D[Frame]
```

## How the crate uses it
Lines: 39-39
The renderer registry looks up renderers by pattern name and calls render with a frame and area. That code is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant S as SplitPaneRenderer
R->>S: pattern_name
S->>R: split-pane
R->>S: render
```
