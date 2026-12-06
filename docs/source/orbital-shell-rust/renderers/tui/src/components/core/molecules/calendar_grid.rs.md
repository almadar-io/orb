## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the calendar-grid pattern. The header names the generator script. The terminal output is only a bordered box holding the month name, not a grid of days.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. CalendarGridRenderer is a unit struct with an associated constant NAME.

## The trait impl and body
Lines: 19-39
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused. The body reads the month prop with a default of Calendar and passes it to a Paragraph, which gets a Block with all borders and is rendered into the area.

```mermaid
classDiagram
PatternRenderer <|-- CalendarGridRenderer
CalendarGridRenderer --> Frame : draws on
CalendarGridRenderer --> Value : reads props
```

## How the crate uses it
Lines: 39-39
The core register module, declared elsewhere, maps the pattern name to this renderer.
