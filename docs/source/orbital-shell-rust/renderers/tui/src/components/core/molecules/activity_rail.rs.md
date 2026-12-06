## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the activity-rail pattern. The header names the generator script. Terminal output for this pattern is a generic debug box listing prop values and not a real rail.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. ActivityRailRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-31
The impl satisfies PatternRenderer, a trait defined elsewhere, with pattern_name returning NAME and render drawing into a Rect. Entity and context are unused and underscore prefixed.

```mermaid
classDiagram
PatternRenderer <|-- ActivityRailRenderer
ActivityRailRenderer --> Frame : draws on
ActivityRailRenderer --> Value : reads props
```

## Listing the props
Lines: 32-65
A mutable vector of Line starts with a dark gray bold title, the pattern name in brackets, built with Span::styled and a chained Style. Then six lines are pushed, one each for items, active, onChange, onSelect, footer and testId. Each reads the prop with get_string_or and a dash default. Style methods like fg and add_modifier follow the builder pattern, each consuming and returning a Style.

## Drawing the box
Lines: 67-76
The vector becomes Text, wrapped in a Paragraph with a Block that has all borders in dark gray, and render_widget draws it.

```mermaid
flowchart LR
A[Props] --> B[Line list]
B --> C[Paragraph]
C --> D[Frame]
```

## How the crate uses it
Lines: 76-76
The core register module, declared elsewhere, registers the renderer under its pattern name.
