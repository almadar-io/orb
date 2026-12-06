## What this file is for
Lines: 1-11
This file is the terminal renderer for the atlas-panel pattern in the Rust shell's ratatui backend. Lines 1 to 4 are a doc comment saying a TypeScript generator, generate-rust-renderers.ts with the tui backend, produced it and must be re-run when patterns change, so changes go to the generator or the pattern source.

Lines 6 to 10 are the imports: the PatternRenderer trait from the crate root, the client helpers through a glob import, Value from orbital_core, and ratatui's Rect and Frame. The glob import supplies RenderContext.

## The renderer type and its trait
Lines: 12-23
AtlasPanelRenderer is a unit struct with no fields. Its inherent impl defines the associated constant NAME as atlas-panel, and the PatternRenderer impl, a trait defined elsewhere, returns it from pattern_name as a borrowed str with static lifetime.

```mermaid
classDiagram
PatternRenderer <|-- AtlasPanelRenderer
AtlasPanelRenderer --> NAME : constant
```

## The render method
Lines: 24-46
The method first computes a label with a chain of Option adapters. as_object, and_then and or_else step through the props: asset must be an object, then name is tried and sprite is the fallback, then as_str turns the value into text. If anything is missing, unwrap_or returns panel. Each closure is an inline function, and Option makes the missing-data case explicit instead of using null.

The label becomes a one-line Paragraph, wrapped in a Block with all borders. frame.render_widget paints it into the area. Unlike the atlas-image renderer, which shows a bracketed label, this one draws a bordered box.

```mermaid
flowchart LR
A[props] --> B[asset object]
B --> C[name or sprite]
C --> D[Paragraph]
D --> E[Block borders]
```

## How the crate uses it
Lines: 47-47
The file ends with the closing brace of the impl. The sibling mod.rs declares this file with pub mod atlas_panel. What resolves the pattern name atlas-panel to this type is defined elsewhere.
