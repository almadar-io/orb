## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the stat-card pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

StatCardRenderer is a unit struct with an associated constant NAME of stat-card. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-42
The PatternRenderer impl returns NAME from pattern_name. In render, a Paragraph is built from get_string_or on the value key, with the default 0. The Block has all borders, and its title is get_string_or on the label key, with an empty default. So the number is the body and the label is the frame title. Both helpers return owned Strings, and the builders accept them by value.

```mermaid
flowchart LR
A[value prop] --> B[Paragraph]
C[label prop] --> D[Block title]
B --> E[Frame]
D --> E
```

## How the crate uses it
Lines: 42-42
The renderer registry matches by pattern name and calls render with a frame and area. That wiring is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant S as StatCardRenderer
R->>S: pattern_name
S->>R: stat-card
R->>S: render
```
