## What this file is for
Lines: 1-11
This is a generated terminal renderer for the input-group pattern in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer and its render method
Lines: 12-40
InputGroupRenderer is a unit struct with an associated constant NAME set to input-group. The PatternRenderer impl returns it from pattern_name.

The render method reads the label prop with get_string_or, defaulting to an empty string, and draws it as a one-line Paragraph in a bordered Block. A trait impl must supply every method the trait requires, and here those are pattern_name and render.

```mermaid
flowchart LR
A[InputGroupRenderer] -->|implements| B[PatternRenderer]
B --> C[render]
C --> D[get_string_or label]
D --> E[Paragraph in Block]
```

## How the crate uses it
Lines: 40-40
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
