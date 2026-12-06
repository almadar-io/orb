## What this file is for
Lines: 1-11
This is a generated terminal renderer for the form-layout pattern, inside the TUI renderer of the Rust shell. A TypeScript generator in tools/almadar-pattern-sync produced it. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer and its render method
Lines: 12-41
FormLayoutRenderer is a unit struct with no fields. Its associated constant NAME is form-layout, and pattern_name returns it as a borrowed string slice.

The render method reads totalCount from the props with get_number_or, defaulting to zero. The helper returns a float, and the code casts it with as i64, which truncates toward zero. It then draws a one-line Paragraph that says form-layout with the count, inside a bordered Block. This renderer does not draw the form's children. It only prints a placeholder summary line, a common choice for container patterns in a terminal.

```mermaid
flowchart LR
A[FormLayoutRenderer] -->|implements| B[PatternRenderer]
B --> C[render]
C --> D[get_number_or totalCount]
D --> E[cast to i64]
E --> F[Paragraph in Block]
```

## How the crate uses it
Lines: 41-41
The molecules module beside this file registers the renderer under its pattern name, and the shell calls render for every form-layout node it finds.
