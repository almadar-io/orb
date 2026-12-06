## What this file is for
Lines: 1-2
This is the module file for the core molecules renderers of the TUI renderer in the Rust shell. A mod.rs file is the root of a directory module in Rust, so everything in the molecules folder is reached through it. The doc comment on line 1 uses the inner form, which documents the module itself.

## The module list
Lines: 3-131
The rest of the file is a flat list of pub mod declarations, one per generated renderer file, in alphabetical order. The first ones are accordion, activation_block and activity_rail, and the last ones are wizard_container, wizard_navigation and wizard_progress. A mod declaration tells the compiler to load a file with that name from the same folder, and pub makes the module visible to code outside this one.

The file has no logic. It does not re-export the renderers or build a registry, so any code that wants a renderer reaches it by its module path, for example molecules::gantt::GanttRenderer. Each declared module holds one unit struct that implements the PatternRenderer trait, defined at the crate root.

```mermaid
flowchart LR
A[molecules mod.rs] --> B[accordion]
A --> C[gantt]
A --> D[menu]
A --> E[wizard_progress]
A --> F[about 125 more modules]
```

## How the crate uses it
Lines: 131-131
The parent module under components/core declares this module, and a registration step elsewhere in the TUI crate, which this file does not show, collects the renderer structs and matches them by the pattern name each one returns. Adding a pattern means regenerating its file and adding a line here, which the generator named in each file header handles.
