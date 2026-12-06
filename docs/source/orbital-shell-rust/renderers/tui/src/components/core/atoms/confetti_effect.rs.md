## What this file is for
Lines: 1-11
This file is the terminal renderer for the confetti-effect pattern in the Rust shell's ratatui backend. Lines 1 to 4 are a doc comment saying a TypeScript generator, generate-rust-renderers.ts with the tui backend, wrote it and must be re-run when patterns change, so edits belong in the generator or the pattern source. Lines 6 to 10 are the imports: the PatternRenderer trait, the client helpers through a glob import, Value, and ratatui's Rect and Frame.

## The renderer type and its trait
Lines: 12-23
ConfettiEffectRenderer is a unit struct with no fields. Its inherent impl declares the associated constant NAME as confetti-effect, and the PatternRenderer impl returns it from pattern_name as a borrowed static str. The trait is defined elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- ConfettiEffectRenderer
ConfettiEffectRenderer --> NAME : constant
```

## The render method
Lines: 24-42
render reads the particleCount prop with get_number_or, which returns a float with a default of 40, and casts it to usize with as. A cast from float to an unsigned integer saturates, so a negative number becomes zero. The method then builds a string from a fixed row of star glyphs with an iterator chain: chars yields characters, take limits them to the smaller of the count and 20, and collect gathers them into a String. The count.min(20) call caps the row so it stays short.

The Line is given a yellow foreground with a Style builder and drawn by a Paragraph at the area. The effect is static: no animation runs in the terminal.

```mermaid
flowchart LR
A[particleCount] --> B[min 20]
B --> C[take chars]
C --> D[Line yellow]
D --> E[Paragraph]
```

## How the crate uses it
Lines: 43-43
The file ends with the closing brace of the impl. The sibling mod.rs declares this file with pub mod confetti_effect. What resolves the pattern name confetti-effect to this type is defined elsewhere.
