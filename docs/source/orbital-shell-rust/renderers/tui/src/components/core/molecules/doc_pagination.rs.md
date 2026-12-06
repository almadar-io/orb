## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the doc-pagination pattern. The header names the generator script. A terminal draw shows only a fixed pair of labels.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. DocPaginationRenderer is a unit struct with an associated constant NAME.

## The trait impl and body
Lines: 19-36
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Props, entity and context are unused. The body draws the literal text of Prev and Next buttons as a Line in a Paragraph. Real previous and next links are not read from the props here.

```mermaid
classDiagram
PatternRenderer <|-- DocPaginationRenderer
DocPaginationRenderer --> Frame : draws on
```

## How the crate uses it
Lines: 36-36
The core register module, declared elsewhere, registers the renderer by its pattern name.
