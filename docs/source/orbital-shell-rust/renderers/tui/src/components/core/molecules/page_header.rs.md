## What this file is for
Lines: 1-11
This is a generated terminal renderer for the page-header pattern in the TUI renderer of the Rust shell. A TypeScript generator wrote it, as the header says. The imports bring in the PatternRenderer trait, the orbital_core client helpers, Value, and the ratatui Rect and Frame types.

## The renderer type
Lines: 12-22
PageHeaderRenderer is a unit struct with an associated constant NAME set to page-header. The PatternRenderer impl returns it from pattern_name.

```mermaid
flowchart LR
A[PageHeaderRenderer] -->|has const| B[NAME]
A -->|implements| C[PatternRenderer]
C --> D[render]
```

## Title and subtitle
Lines: 24-49
The render method reads title and subtitle with get_string_or, both defaulting to empty strings. The title is wrapped in a Span with a bold Style and put in a Line, and the subtitle becomes a plain Line. A Span carries a style for a run of text, so one Line can mix styles. Both lines go in a vector for the Paragraph, which has only a bottom border.

```mermaid
flowchart LR
A[title prop] --> B[bold Span]
C[subtitle prop] --> D[plain Line]
B --> E[Paragraph]
D --> E
E --> F[bottom border Block]
```

## How the crate uses it
Lines: 49-49
The molecules module in the same folder registers this renderer under its pattern name for the shell to call.
