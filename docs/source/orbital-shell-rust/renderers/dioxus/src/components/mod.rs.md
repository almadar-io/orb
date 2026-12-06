## What this file is for
Lines: 1-5
This module file sits at the root of the components tree of the Dioxus renderer. Its doc comment says the layout mirrors the almadar-ui components folder, so a pattern found in the web UI has a matching place here.

Three public submodules are declared: avl, core and game. The mod keyword loads each from its own folder or file, and pub makes them reachable from the rest of the crate. The contents of those modules are defined elsewhere. This file adds no logic, only the tree shape, and the crate's registry code reaches the renderers through these paths.

```mermaid
flowchart LR
A[components] --> B[avl]
A --> C[core]
A --> D[game]
```
