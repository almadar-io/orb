## What this file is for
Lines: 1-11
This file is the terminal renderer for the law-reference-tooltip pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
LawReferenceTooltipRenderer is a unit struct. Its inherent impl declares the associated constant NAME as law-reference-tooltip, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- LawReferenceTooltipRenderer
LawReferenceTooltipRenderer --> NAME : constant
```

## The render method
Lines: 24-37
render reads the reference prop with get_string_or and an empty default. It formats the text after a section sign with the format! macro and draws it in a Paragraph at the area. The section sign stands in for the hover tooltip of the web version: the terminal shows the reference inline.

```mermaid
flowchart LR
A[reference prop] --> B[format section sign]
B --> C[Paragraph]
C --> D[render_widget]
```

## How the crate uses it
Lines: 38-38
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name law-reference-tooltip to it. The registry is defined elsewhere.
