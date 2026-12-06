## What this file is for
Lines: 1-11
This file is the terminal renderer for the avatar pattern in the Rust shell's ratatui backend. Lines 1 to 4 are a doc comment saying a TypeScript generator, generate-rust-renderers.ts with the tui backend, wrote it and must be re-run when patterns change, so changes belong in the generator or the pattern source. Lines 6 to 10 are the imports: the PatternRenderer trait from the crate root, the client helpers through a glob import, Value from orbital_core, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
AvatarRenderer is a unit struct with no fields. Its inherent impl declares the associated constant NAME as avatar, and the PatternRenderer impl, with the trait defined elsewhere, returns it from pattern_name as a borrowed static str.

```mermaid
classDiagram
PatternRenderer <|-- AvatarRenderer
AvatarRenderer --> NAME : constant
```

## The render method
Lines: 24-42
render reads two string props through get_string_or, name and initials, each with an empty default. It then picks what to show with an if expression, which in Rust yields a value. If initials is empty, it takes the first character of the name with chars().next(), which returns an Option of char because the name may be empty. unwrap_or supplies a question mark in that case, and to_string makes an owned String. Otherwise the initials are moved into display.

Both branches produce a String, so they type-check as one value. The result is wrapped in square brackets and drawn as a one-line Paragraph over the area. Using chars rather than bytes keeps multi-byte letters whole.

```mermaid
flowchart LR
A[initials] --> C[display]
B[name first char] --> C
C --> D[Paragraph]
```

## How the crate uses it
Lines: 43-43
The file ends with the closing brace of the impl. The sibling mod.rs declares this file with pub mod avatar. What resolves the pattern name avatar to this type is defined elsewhere.
