## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the stat-display pattern. The generator script named in the header comments writes it, so changes belong in the generator. It is one of the molecule renderers in the core components of the TUI renderer in the Rust shell.

StatDisplayRenderer is a unit struct with no fields, and its associated constant NAME holds stat-display. The imports bring in the PatternRenderer trait from the crate root, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-49
The PatternRenderer impl returns NAME from pattern_name, then render draws. Its entity and context arguments are unused, which the leading underscores signal.

The body imports Modifier, Style, Line, Span, Text, Block, Borders and Paragraph locally. It reads label with get_string_or and an empty default, and value with default 0. It then builds a Vec of two Lines. The first wraps the value in a Span styled with Style::default().add_modifier(Modifier::BOLD), so the number prints bold. The second line is the plain label. Line::from works through the From trait, which converts a String or a Span into a Line. Text::from turns the vector into multi-line text for a bordered Paragraph.

```mermaid
flowchart LR
A[props] --> B[label]
A --> C[value]
C --> D[Bold span]
D --> E[Paragraph]
B --> E
```

## How the crate uses it
Lines: 49-49
The registry finds this renderer by the pattern name and calls render with the frame and area. Registration happens in other files that this lesson does not show.

```mermaid
sequenceDiagram
participant R as Registry
participant S as StatDisplayRenderer
participant F as Frame
R->>S: render
S->>F: render_widget
```
