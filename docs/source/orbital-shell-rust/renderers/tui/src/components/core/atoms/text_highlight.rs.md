## What this file is for
Lines: 1-11
This file is the terminal renderer for the text-highlight pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
TextHighlightRenderer is a unit struct. Its inherent impl declares the associated constant NAME as text-highlight, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- TextHighlightRenderer
TextHighlightRenderer --> NAME : constant
```

## The render method
Lines: 24-43
render reads the text prop with get_string_or and an empty default and wraps it in a Span::styled with a Style whose background is yellow and foreground black, set by the builder methods bg and fg. A Span is a run of text with one style. It goes into a Line, then a Paragraph, and frame.render_widget draws it at the area, so the text looks marked with a highlighter.

```mermaid
flowchart LR
A[text prop] --> B[Span styled]
B --> C[Line]
C --> D[Paragraph]
```

## How the crate uses it
Lines: 44-44
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name text-highlight to it. The registry is defined elsewhere.
