## What this file is for
Lines: 1-11
This file is the terminal renderer for the atlas-image pattern in the Rust shell's ratatui backend. Lines 1 to 4 are a doc comment saying a TypeScript generator, generate-rust-renderers.ts with the tui backend, wrote it and must be re-run when patterns change, so edits belong in the generator or the pattern source.

Lines 6 to 10 are the imports: the PatternRenderer trait from the crate root, the client helpers through a glob import, Value from orbital_core, and ratatui's Rect and Frame. The glob import makes RenderContext visible.

## The renderer type and its trait
Lines: 12-23
AtlasImageRenderer is a unit struct. Its inherent impl defines the associated constant NAME as atlas-image. The PatternRenderer impl, with the trait defined elsewhere, returns that constant from pattern_name as a borrowed str with static lifetime.

```mermaid
classDiagram
PatternRenderer <|-- AtlasImageRenderer
AtlasImageRenderer --> NAME : constant
```

## The render method
Lines: 24-42
A terminal cannot show a sprite, so render draws a text label. It walks into the props with a chain of Option methods. as_object returns Some only if the value is an object. and_then runs the next step only on Some, so each step either continues or stops with None. The chain looks up asset, treats it as an object, takes name, or else sprite through or_else, and converts it to a str with as_str. unwrap_or supplies atlas-image if any step failed.

The closures such as |o| o.get(asset) are anonymous functions passed to the adapters. The label is a str borrowed from the props, so it lives as long as the props do. The result is formatted into a bracketed line with a picture glyph and painted by a Paragraph at the area. Missing data degrades to a default label and never panics.

```mermaid
flowchart LR
A[props] --> B[asset object]
B --> C[name or sprite]
C --> D[label]
D --> E[Paragraph]
```

## How the crate uses it
Lines: 43-43
The file ends with the closing brace of the impl. The sibling mod.rs declares this file with pub mod atlas_image. What looks the renderer up by atlas-image is defined elsewhere.
