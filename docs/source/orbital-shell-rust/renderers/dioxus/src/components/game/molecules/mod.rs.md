## What this file is for
Lines: 1-10
This file is the module index of the game molecules folder in the Dioxus renderer. Its doc comment calls it the game molecules renderers. It holds only module declarations, one per file in the folder: action_palette, action_tile, control_grid, game_menu, sequence_bar, stat_badge, state_json_view and trait_slot.

pub mod tells the compiler to load each file and make it visible to the crate. A file belongs to the program only when a parent declares it, so every new molecule needs one line here.

```mermaid
flowchart LR
A[molecules mod] --> B[action_palette]
A --> C[control_grid]
A --> D[game_menu]
A --> E[5 more modules]
```

## How the crate uses it
Lines: 10-10
Each module defines a renderer struct for one game molecule pattern, and the game register.rs file imports those structs to add them to the registry. Some modules are also used by their siblings: sequence_bar calls a function from trait_slot by its full path, and the action palette builds specs for the action tile. The molecules compose the atoms of the sibling atoms folder, such as the control button and the choice button.
