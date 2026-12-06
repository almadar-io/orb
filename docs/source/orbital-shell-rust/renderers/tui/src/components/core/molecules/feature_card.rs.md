## What this file is for
Lines: 1-17
This generated file renders the feature-card pattern in the terminal as a titled box with wrapped description text. The header names the generator script. It is a molecule in the core components of the tui renderer.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. FeatureCardRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-31
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused.

```mermaid
classDiagram
PatternRenderer <|-- FeatureCardRenderer
FeatureCardRenderer --> Frame : draws on
FeatureCardRenderer --> Value : reads props
```

## Drawing the card
Lines: 32-44
The description prop becomes a Paragraph with word wrap and trim, and a Block with all borders and a title read from the title prop, defaulting to Feature. The icon prop is not read, so no icon appears. A builder chain applies wrap and block in turn.

```mermaid
flowchart LR
A[description] --> B[Paragraph wrapped]
C[title] --> D[Block title]
B --> E[Frame]
D --> B
```

## How the crate uses it
Lines: 44-44
The core register module, declared elsewhere, registers the renderer by its pattern name.
