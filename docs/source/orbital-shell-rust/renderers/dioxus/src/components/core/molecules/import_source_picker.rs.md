## What this file is for
Lines: 1-19
This file renders the import-source-picker pattern for the Dioxus renderer: a list of places an import can start from, with a title and an optional extra block. Its header comment says it is generated from a template by a script, so changes belong in the template and the file is regenerated.

ImportSourcePickerRenderer is a unit struct with an associated constant NAME. The imports bring in merge_class_name, the helpers and the recurse module of orbital_core, plus Value.

## Reading props
Lines: 21-42
render merges a base class, reads an optional non-empty title, the onSelect event name, the sources array and an optional moreSources spec, which is kept only if it is not null. The sink is copied out of the view so that closures can use it.

## Rows
Lines: 43-81
Each source becomes a div with the button role. The code reads an id, a label, an optional description and an icon turned into a glyph by icon_name_to_glyph. A source is blocked when it is disabled or when its kind is file, which the picker cannot take. A blocked row has faded classes, a tab index of minus one and aria-disabled set to true.

The onclick handler is a move closure. It clones the event name and the picked id into itself, returns early when blocked and otherwise calls the sink with the event name and the id as a string. Cloning before the closure lets the loop body create one closure for each row.

```mermaid
sequenceDiagram
participant U as User
participant R as source row
participant S as sink
U->>R: click
R->>S: onSelect with id
```

## The extra block and use
Lines: 82-86
When moreSources is given, it is drawn through the registry after the rows. The registry module registers this renderer under import-source-picker, and import flows listen for the onSelect event to learn which source was chosen.

```mermaid
flowchart LR
A[sources] --> B[blocked check]
B --> C[row markup]
D[moreSources] --> E[registry render_spec]
```
