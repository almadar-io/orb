## What this file is for
Lines: 1-27
This file is the module index of the core organisms folder in the Dioxus renderer. Its doc comment calls it the core organisms renderers. It holds no code of its own, only a list of public module declarations, one per file in the folder.

A line such as pub mod form tells the compiler to load form.rs from this folder and to make that module visible to the rest of the crate and to users of the crate. Module declarations are how Rust builds its tree: a file is part of the program only when some parent declares it. The list is alphabetical, from chat_bar to ui_slot_renderer, and it includes this batch's files such as detail_panel, dock_layout, drawer_slot, flow_canvas, form, form_section, layers_panel, master_detail_layout, media_gallery, modal_slot and orb_inspector.

```mermaid
flowchart LR
A[organisms mod] --> B[detail_panel]
A --> C[form]
A --> D[media_gallery]
A --> E[22 more modules]
```

## How the crate uses it
Lines: 27-27
Each module in this list defines a renderer struct for one pattern name. A registration file in the parent folder, register.rs, imports those structs and adds them to the pattern registry. Adding an organism therefore takes two steps: a new file in this folder, and one line here. Without the line the file is never compiled, and the registry never sees it.
