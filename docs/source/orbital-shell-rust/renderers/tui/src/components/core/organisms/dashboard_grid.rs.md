## What this file is for
Lines: 1-17
This is a generated terminal renderer for the dashboard-grid pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

DashboardGridRenderer is a unit struct with no fields, and its associated constant NAME holds dashboard-grid. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## Choosing the stats
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. In render, a block expression reads the stats array and, if it is empty, reads metrics instead. The block owns a mutable local s and returns it, so the outer binding stays immutable. This is a common way to scope mutation to a few lines.

```mermaid
flowchart LR
A[stats key] --> C[stats]
B[metrics key] -->|if empty| C
```

## One line per stat
Lines: 41-62
The stats are iterated by reference. A closure maps each stat to a Line made with the format macro: the label, a colon, and the value. The label comes from an Option chain on the object with an empty default. The value comes from the value key, converted by the format_value helper through map and defaulting to an empty string with unwrap_or_default. Passing the function format_value directly to map works because a function item can stand in for a closure. The lines are collected into a Vec and drawn in a bordered Paragraph titled Dashboard. The terminal version draws a list, not a grid.

```mermaid
sequenceDiagram
participant R as Registry
participant D as DashboardGridRenderer
participant F as Frame
R->>D: render with stats
D->>F: render_widget Paragraph
```

## How the crate uses it
Lines: 62-62
The registry finds the renderer by pattern name and calls render. That wiring is defined elsewhere in the crate.
