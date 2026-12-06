## What this file is for
Lines: 1-11
This file is the module index of the game atoms folder in the Dioxus renderer. Its doc comment calls it the game atoms renderers. It holds only module declarations, one per file in the folder: choice_button, control_button, dialogue_bubble, game_audio_cue, game_audio_toggle, health_bar, score_display and timer_display.

pub mod tells the compiler to load each file and make it visible to the crate. A file belongs to the program only when a parent declares it.

```mermaid
flowchart LR
A[atoms mod] --> B[choice_button]
A --> C[health_bar]
A --> D[game_audio_cue]
A --> E[5 more modules]
```

## Conditional compilation and crate use
Lines: 6-11
One declaration has an attribute above it. The game_audio_cue module is compiled only when the native-audio feature is on and the target is not wasm, using cfg with all and not. That module drives a native audio session, so it makes no sense in a browser build, and the compiler leaves it out entirely there. Any code that names the module must carry the same condition or it will not compile.

Each declared module defines a renderer struct for one game atom pattern. The game register.rs in the parent folder imports those structs and adds them to the registry, and the molecules in the sibling folder build on these atoms.
