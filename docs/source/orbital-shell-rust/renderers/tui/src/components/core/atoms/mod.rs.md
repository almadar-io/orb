## What this file is for
Lines: 1-2
This is the module file for the core atoms renderers of the TUI backend. Its doc comment is one line. The file holds no logic: it only lists the submodules, one per pattern, that make up the directory. A mod.rs file is how Rust names a directory as a module, so the files beside it become its children.

## The module declarations
Lines: 3-30
Each line is pub mod followed by a name, which tells the compiler to load the file of that name in this directory and to make the module visible to the rest of the crate. The list runs in alphabetical order, from animated_graphic, animated_reveal and aside, through atlas_image, atlas_panel, avatar, badge, button, card and center, and on to checkbox, dialog, divider, icon, image, input and label, up to overlay on line 30.

One entry, pub mod r#box, uses a raw identifier. Box is a standard library type name and not a keyword, but r# lets a name that clashes with a reserved word stand as an identifier, and the file is still box.rs. 20 more modules follow in this stretch.

```mermaid
flowchart LR
A[atoms mod] --> B[animated_graphic]
A --> C[button]
A --> D[overlay]
A --> E[27 more modules]
```

## The rest of the list
Lines: 31-65
The list continues with pattern_tile, presence, progress_bar, radio, range_slider, section_header, select, spacer, sparkline, spinner, stack, status_dot and the svg_ family, then switch, text_highlight, textarea, theme_toggle, time_slot_cell, trait_frame, trend_indicator, typewriter_text, typography, video_embed and vstack on the last line. Every name matches a generated renderer file. Where a name has no file in this batch, its file is defined elsewhere.

Because the modules are pub, code higher up the crate can reach a renderer by path, such as atoms::button::ButtonRenderer. Visibility is the rule that decides which paths other modules can name.

```mermaid
flowchart LR
A[atoms mod] --> B[pattern_tile]
A --> C[svg_ family]
A --> D[vstack]
A --> E[switch]
```

## How the crate uses it
Lines: 65-65
The parent module of the TUI components declares this atoms module, and the registry that builds the table of renderers imports each type through these paths. Because the generator re-emits this list when a pattern is added or renamed, a missing line here would leave a generated renderer file unreachable and never compiled. The registry itself is defined elsewhere.
