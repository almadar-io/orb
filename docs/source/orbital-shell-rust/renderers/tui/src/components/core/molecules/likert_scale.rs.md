## What this file is for
Lines: 1-11
This is a generated terminal renderer for the likert-scale pattern in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer and its render method
Lines: 12-40
LikertScaleRenderer is a unit struct with an associated constant NAME set to likert-scale, returned by pattern_name from the PatternRenderer impl.

The render method reads the question prop with get_string_or, defaulting to Likert, and draws it as a one-line Paragraph in a bordered Block. It does not draw the scale points. The entity and context parameters are unused and start with an underscore so the compiler stays quiet.

```mermaid
flowchart LR
A[LikertScaleRenderer] -->|implements| B[PatternRenderer]
B --> C[render]
C --> D[get_string_or question]
D --> E[Paragraph in Block]
```

## How the crate uses it
Lines: 40-40
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
