## What this file is for
Lines: 1-11
This file is the terminal renderer for the textarea pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
TextareaRenderer is a unit struct with no fields. Its inherent impl declares the associated constant NAME as textarea, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- TextareaRenderer
TextareaRenderer --> NAME : constant
```

## The render method
Lines: 24-40
render reads the placeholder prop with get_string_or and an empty default, puts it in a bracketed textarea label with the format! macro, and draws that single line with a Paragraph at the area. The value prop is not read, unlike the input renderer, so entered text is not shown here.

```mermaid
flowchart LR
A[placeholder prop] --> B[format textarea]
B --> C[Paragraph]
C --> D[render_widget]
```

## How the crate uses it
Lines: 41-41
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name textarea to it. The registry is defined elsewhere.
