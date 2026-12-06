## What this file is for
Lines: 1-3
This module file declares the submodules of the core organisms renderers in the TUI crate. Its doc comment says core organisms renderers. It holds no code of its own, only module declarations, so it acts as the table of contents for the folder.

Each pub mod line tells the compiler to load a file of the same name from this folder and expose it as a public child module. The first lines name chat_bar, code_runner_panel and dashboard_grid.

```mermaid
flowchart LR
A[organisms] --> B[chat_bar]
A --> C[code_runner_panel]
A --> D[dashboard_grid]
A --> E[22 more modules]
```

## The module list
Lines: 4-27
The list continues in alphabetical order through detail_panel, dock_layout, drawer_slot, flow_canvas, form, form_section, layers_panel, master_detail_layout, media_gallery, modal_slot, orb_inspector, runtime_debugger, segment_renderer, split_pane, stat_card, state_machine_view, subagent_trace_panel, tabbed_container, timeline, toast_slot, ui_slot_component and ui_slot_renderer. That makes 25 modules in all. Marking each module pub makes it visible to code outside this folder, which is how the parent register module can name the renderer types inside them. Modules and visibility are how Rust organizes code into a tree and controls what other code may reach.

```mermaid
stateDiagram-v2
[*] --> Declared
Declared --> Compiled : file exists
Compiled --> Visible : pub mod
```

## How the crate uses it
Lines: 27-27
The parent core components module, and its register module, reach into these children by path to build renderer instances. Those files are defined elsewhere. Adding a new pattern means adding a file and a line here, which the generator script named in the sibling files does.
