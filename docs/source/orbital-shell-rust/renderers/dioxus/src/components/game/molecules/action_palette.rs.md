## What this file is for
Lines: 1-33
This file is the Dioxus renderer for the action-palette pattern, a panel of draggable action tiles that a player can pick from. It lives in the game molecules folder of the Dioxus renderer in the Rust shell. It builds an action-tile spec for every action and lets the registry draw them.

The imports bring in merge_class_name, shared_root_attrs, the registry, the renderer trait and view, the Dioxus prelude, helpers including get_array and get_string_array, and Value and ValueMap. ActionPaletteRenderer is a unit struct with the pattern name action-palette.

The render method reads the root attributes, the merged class, the actions array, the list of used action ids, an allowDuplicates flag, an optional label and size and an optional category colour map.

```mermaid
flowchart LR
A[actions] --> B[action-tile specs]
C[usedActionIds] --> B
B --> D[registry]
```

## Building the tiles
Lines: 34-64
The rsx draws a section with the class, a padded and bordered style that uses CSS variables, and the spread root attributes. A label div shows when a label exists. A flex wrap container holds the tiles.

A for loop goes over the actions. For each one it reads the id, and decides the disabled flag: a tile is disabled when duplicates are not allowed and the id is already in the used list, checked with contains on a Vec of Strings. It builds a ValueMap with the type action-tile, the action, the disabled flag and the optional size and category colours, then renders it through the registry. The tile is wrapped in a div with a key equal to its id, so Dioxus can match tiles between renders. A block inside a for loop can hold several statements and end with the element.

The action-tile pattern is in the sibling action_tile file, and the game registry registers both by name.

```mermaid
sequenceDiagram
participant P as palette
participant R as registry
participant T as action-tile
P->>R: render_spec action-tile
R->>T: render
T->>P: Element
```
