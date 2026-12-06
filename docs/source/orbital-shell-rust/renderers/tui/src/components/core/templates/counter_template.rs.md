## What this file is for
Lines: 1-17
This file is a generated terminal renderer for the counter-template pattern. The header comments name the generator script that writes it. It is a template renderer in the TUI renderer's core components in the Rust shell.

CounterTemplateRenderer is a unit struct with an associated constant NAME of counter-template. It imports the PatternRenderer trait, orbital_core client helpers and Value, and ratatui Rect and Frame.

## The render method
Lines: 19-50
The PatternRenderer impl returns NAME from pattern_name. In render, get_number_or reads count with a default of 0.0, and the as i64 cast turns it into an integer. A cast with as never fails, and it truncates toward zero.

The text is built with the format macro, using a string literal that spans two lines: the count, then a newline, then the minus and plus button labels in brackets. A multi line string literal keeps the line break as written. The Paragraph is centered and wrapped in a bordered Block whose title is get_string_or on the title key, with the default Counter. The buttons are only drawn text, since this file has no input handling.

```mermaid
flowchart LR
A[count] --> C[Paragraph]
B[title] --> D[Block title]
C --> E[Frame]
D --> E
```

## How the crate uses it
Lines: 50-50
The registry file boxes an instance and registers it by pattern name. That file is a sibling, and the trait is defined elsewhere in the crate.

```mermaid
sequenceDiagram
participant R as Registry
participant C as CounterTemplateRenderer
R->>C: pattern_name
C->>R: counter-template
R->>C: render
```
