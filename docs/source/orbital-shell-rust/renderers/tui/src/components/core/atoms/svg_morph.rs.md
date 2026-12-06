## What this file is for
Lines: 1-11
This file is the terminal renderer for the svg-morph pattern in the Rust shell's ratatui backend. A TypeScript generator wrote it, so edits belong in the generator or the pattern source. The imports bring in the PatternRenderer trait, the client helpers, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
SvgMorphRenderer is a unit struct with no fields. Its inherent impl declares the associated constant NAME as svg-morph, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- SvgMorphRenderer
SvgMorphRenderer --> NAME : constant
```

## The render method
Lines: 24-41
render reads the variant prop with get_string_or, defaulting to circle. A match on variant.as_str() picks a glyph: square or rect gives a small square, triangle gives a triangle, and the wildcard arm gives a filled circle. The bar inside the first arm is an or-pattern that matches either string. A match must be exhaustive, and the underscore arm guarantees that for any unknown variant.

The glyph is formatted after the word morph in brackets and a Paragraph draws it at the area. The web pattern animates between shapes, and this version shows the current one.

```mermaid
flowchart LR
A[variant prop] --> B[match]
B --> C[glyph]
C --> D[Paragraph]
```

## How the crate uses it
Lines: 42-42
The file ends with the impl's closing brace. The atoms module declares this file and the crate's registry resolves the pattern name svg-morph to it. The registry is defined elsewhere.
