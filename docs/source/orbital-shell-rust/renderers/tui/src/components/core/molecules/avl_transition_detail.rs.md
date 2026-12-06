## What this file is for
Lines: 1-17
This generated file is the terminal renderer for the avl-transition-detail pattern. The header names the generator script. The output is a generic labelled box listing prop values and not a rich transition view.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. AvlTransitionDetailRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-31
The impl satisfies PatternRenderer, a trait defined elsewhere in the crate, by returning NAME and drawing into an area. Entity and context are unused and underscore prefixed.

```mermaid
classDiagram
PatternRenderer <|-- AvlTransitionDetailRenderer
AvlTransitionDetailRenderer --> Frame : draws on
AvlTransitionDetailRenderer --> Value : reads props
```

## Listing the props
Lines: 32-65
A mutable vector of Line starts with a dark gray bold title made from the pattern name. Six lines follow, one each for orbital, trait, transition, schema, transitionIndex and scene. Each reads a prop with get_string_or and a dash default and builds text with format!. Because the helper returns strings, structured props such as the schema appear in their string form or as the default.

## Drawing the box
Lines: 67-76
The vector becomes Text, wrapped in a Paragraph with a Block that has all borders in dark gray, and render_widget draws it into the area.

```mermaid
flowchart LR
A[Props] --> B[Line list]
B --> C[Paragraph]
C --> D[Frame]
```

## How the crate uses it
Lines: 76-76
The core register module, declared elsewhere, maps the pattern name to this renderer.
