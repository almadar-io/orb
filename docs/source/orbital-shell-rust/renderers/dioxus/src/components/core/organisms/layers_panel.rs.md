## What this file is for
Lines: 1-12
This file renders the layers-panel pattern for the Dioxus renderer. It sits among the organisms in the Rust shell. A layers panel is a list of layers a user can select and reorder, and this renderer does not draw it itself. It rewrites the request as a file-tree pattern and hands that to the registry.

The imports bring in the registry, pattern_spec, the renderer trait and view, the Dioxus prelude, the helpers from orbital_core and Value. LayersPanelRenderer is a unit struct with an associated constant NAME of layers-panel.

```mermaid
flowchart LR
A[layers-panel props] --> B[LayersPanelRenderer]
B --> C[file-tree spec]
C --> D[registry]
```

## Translating props into a file-tree
Lines: 13-40
The trait impl returns NAME from pattern_name. The render method builds a vector of name and value pairs starting with empty items and a look of nav. Optional props are then added with if let Some: selectedId stays under its name, onSelect becomes onNodeSelect, and onReorder becomes onNodeReorder. Each get_string call returns an Option of String, so a missing prop adds nothing.

Finally registry.render_spec renders a file-tree spec made by pattern_spec, with no entity and the same view. The entity parameter is unused and named with a leading underscore to silence the warning. The crate registry registers this renderer under its name, and the file-tree pattern lives elsewhere.

```mermaid
sequenceDiagram
participant R as Registry
participant L as LayersPanelRenderer
participant T as file-tree
R->>L: render
L->>R: render_spec file-tree
R->>T: render
```
