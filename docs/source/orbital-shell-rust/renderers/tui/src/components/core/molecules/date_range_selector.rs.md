## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the date-range-selector pattern. The header names the generator script. A terminal draw shows only a fixed row of preset labels.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. DateRangeSelectorRenderer is a unit struct with an associated constant NAME.

## The trait impl and body
Lines: 19-39
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Props, entity and context are unused. The body draws the fixed text Today, 7d, 30d and All in square brackets inside a Paragraph with a Block that has all borders. Nothing here is interactive, so choosing a range must be handled elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- DateRangeSelectorRenderer
DateRangeSelectorRenderer --> Frame : draws on
```

## How the crate uses it
Lines: 39-39
The core register module, declared elsewhere, registers the renderer by its pattern name.
