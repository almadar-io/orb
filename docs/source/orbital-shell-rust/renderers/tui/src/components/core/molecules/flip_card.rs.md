## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the flip-card pattern. The header names the generator script. A terminal cannot flip a card, so only the front face is drawn.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. FlipCardRenderer is a unit struct with an associated constant NAME.

## The trait impl and body
Lines: 19-39
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused. The body reads the front prop with an empty default and shows it in a Paragraph with a Block that has all borders. The back prop is never read.

```mermaid
classDiagram
PatternRenderer <|-- FlipCardRenderer
FlipCardRenderer --> Frame : draws on
FlipCardRenderer --> Value : reads props
```

## How the crate uses it
Lines: 39-39
The core register module, declared elsewhere, maps the pattern name to this renderer.
