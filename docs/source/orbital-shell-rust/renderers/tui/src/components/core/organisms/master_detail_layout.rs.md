## What this file is for
Lines: 1-17
This is a generated terminal renderer for the master-detail-layout pattern. The header comments name the generator script that writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

MasterDetailLayoutRenderer is a unit struct with no fields. Its associated constant NAME holds master-detail-layout. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. The render method ignores props, entity and context, and draws a bordered Paragraph with the fixed text Master and Detail separated by a slash. It is a placeholder: the terminal view does not split the area into two panes.

```mermaid
flowchart LR
A[Fixed text] --> B[Paragraph]
B --> C[Bordered Block]
C --> D[Frame]
```

## How the crate uses it
Lines: 40-40
The renderer registry matches by pattern name and calls render with a frame and area. That code is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant M as MasterDetailLayoutRenderer
R->>M: pattern_name
M->>R: master-detail-layout
R->>M: render
```
