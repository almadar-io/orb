## What this file is for
Lines: 1-14
This generated file wires the game pattern renderers into the Dioxus registry. The header says it comes from a generator script and is built from the renderer files present on disk.

It imports three renderer types: ScoreDisplayRenderer from the atoms folder, and StatBadgeRenderer and StateJsonViewRenderer from the molecules folder. The function register_dioxus takes a mutable reference to a DioxusPatternRegistry, which is how Rust lets a function change a value it does not own. Each renderer is wrapped in Box::new so it becomes a boxed trait object, which lets the registry hold different renderer types in one collection behind a common trait. The registry type and trait are defined elsewhere.

The rest of the crate calls register_dioxus once while it builds the registry, so every game pattern name resolves to one of these renderers.

```mermaid
flowchart LR
A[register_dioxus] --> B[ScoreDisplayRenderer]
A --> C[StatBadgeRenderer]
A --> D[StateJsonViewRenderer]
```
