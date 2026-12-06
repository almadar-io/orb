## What this file is for
Lines: 1-19
This file is the module index of the core atoms folder in the Dioxus renderer. Its doc comment says core atoms renderers. It holds no logic. Each line is a mod declaration that tells the compiler to load a sibling file as a child module, and the pub keyword makes that child visible outside this module. The first lines declare the animated, aside, atlas, avatar, badge, box, button, card, center, checkbox, conditional wrapper, confetti, day cell, dialog and divider renderers.

The box module is written as pub mod r#box. The r# prefix makes a raw identifier, which lets a Rust keyword be used as a name, because box is reserved by the language.

## Private and public modules
Lines: 20-53
Most declarations are pub. The line for field_draft has no pub, so that module is private to the atoms folder, and only its siblings such as input, select and radio can reach its use_field_draft hook through super. This is how visibility controls which files may share a helper. The remaining lines list filter pill, flip container, game icon, hstack, icon, image, infinite scroll sentinel, input, label, law reference tooltip, overlay, presence, progress bar, radio, range slider, section header, select, spacer, sparkline, spinner, stack, status dot, and the svg family from branch to shield.

```mermaid
flowchart LR
A[atoms mod] --> B[pub modules]
A --> C[field_draft private]
B --> D[each renderer]
C --> E[input select radio]
```

## Conditional modules and the rest
Lines: 54-67
After svg_shield come svg_stack, switch, text_highlight, textarea, theme_toggle, time_slot_cell, trait_frame, trend_indicator, typewriter_text and typography. The video_embed module has a cfg attribute, so it is compiled only for the native feature on targets that are not wasm32, while video_frame and vstack are always present.

## How the crate uses this file
Lines: 67-67
The registry, defined elsewhere in the crate, imports the renderer structs from these modules and registers each one by its pattern name. Because each module is a separate file with one renderer, adding an atom means adding a file and a line here.
