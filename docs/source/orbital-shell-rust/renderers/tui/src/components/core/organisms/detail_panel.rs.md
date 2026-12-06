## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the detail-panel pattern. The header comments name the generator script that writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

DetailPanelRenderer is a unit struct with an associated constant NAME of detail-panel. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-43
The PatternRenderer impl returns NAME from pattern_name. In render, a Paragraph holds the fixed text Detail Panel. The Block has all borders, and its title comes from get_string_or on the title key, with the default Details. So the props only change the frame title, and the panel body is a placeholder. The title method accepts an owned String because it takes anything that converts into a Line.

```mermaid
flowchart LR
A[title prop] --> B[Block title]
C[Fixed text] --> D[Paragraph]
B --> D
D --> E[Frame]
```

## How the crate uses it
Lines: 43-43
The renderer registry matches by pattern name and calls render. That registration code is in other files and is not shown here.

```mermaid
sequenceDiagram
participant R as Registry
participant D as DetailPanelRenderer
R->>D: pattern_name
D->>R: detail-panel
R->>D: render
```
