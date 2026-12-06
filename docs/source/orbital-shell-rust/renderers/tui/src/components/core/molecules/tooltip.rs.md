## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the tooltip pattern. The header comments name the generator script that writes it, so edits belong there. It is a molecule renderer in the TUI renderer's core components in the Rust shell.

TooltipRenderer is a unit struct with no fields. Its associated constant NAME holds tooltip. The imports are the PatternRenderer trait from the crate root, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-44
The PatternRenderer impl returns NAME from pattern_name, and render draws the tooltip. The text comes from get_string_or with the key text, and its default is itself the result of another get_string_or call on the key label with an empty default. That inner call returns an owned String, and as_str borrows it as a slice for the outer call's default argument. The borrow lasts only for the expression, so the temporary String lives long enough. The text becomes a Line in a Paragraph with a bordered Block, drawn into the area.

```mermaid
flowchart LR
A[text prop] --> C[Line]
B[label prop] -->|default| A
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 44-44
The renderer registry looks up this renderer by its pattern name and calls render. That wiring is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant T as TooltipRenderer
R->>T: pattern_name
T->>R: tooltip
R->>T: render
```
