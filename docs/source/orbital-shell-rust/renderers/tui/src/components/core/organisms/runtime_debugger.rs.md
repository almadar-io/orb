## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the runtime-debugger pattern. The generator script named in the header comments writes it. It is an organism renderer in the TUI renderer's core components in the Rust shell.

RuntimeDebuggerRenderer is a unit struct with no fields and an associated constant NAME of runtime-debugger. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-40
The PatternRenderer impl returns NAME from pattern_name. In render, a mutable vector of Lines starts with the single line Debug, built with the vec macro. A for loop over the array of three keys, state, event and data, checks each one with if let. The pattern binds v only when props has that key, since the Option chain returns Some. Each present value is turned into text with format_value and pushed as a line of the form key, colon, value. Missing keys are skipped without any error.

```mermaid
flowchart LR
A[props] --> B[state]
A --> C[event]
A --> D[data]
B --> E[lines]
C --> E
D --> E
```

## Drawing the panel
Lines: 41-50
The lines go into a Paragraph. Its Block has all borders and a yellow border style, built with Style::default().fg(Color::Yellow). Color is an enum, so the style takes one of its variants. The yellow border marks the panel as a debugging aid.

```mermaid
sequenceDiagram
participant R as Registry
participant D as RuntimeDebuggerRenderer
participant F as Frame
R->>D: render
D->>F: render_widget yellow box
```

## How the crate uses it
Lines: 50-50
The registry finds the renderer by pattern name and calls render. That registration is defined elsewhere in the crate.
