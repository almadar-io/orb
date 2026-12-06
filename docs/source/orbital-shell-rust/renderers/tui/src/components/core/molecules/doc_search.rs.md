## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the doc-search pattern. The header names the generator script. It shows a bordered box with the placeholder text of a search field.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. DocSearchRenderer is a unit struct with an associated constant NAME.

## The trait impl and body
Lines: 19-39
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused. The body reads the placeholder prop with a default of Search docs and shows it in a Paragraph with a Block that has all borders. No typing is handled here, so any search input must be handled elsewhere.

```mermaid
classDiagram
PatternRenderer <|-- DocSearchRenderer
DocSearchRenderer --> Frame : draws on
DocSearchRenderer --> Value : reads props
```

## How the crate uses it
Lines: 39-39
The core register module, declared elsewhere, maps the pattern name to this renderer.
