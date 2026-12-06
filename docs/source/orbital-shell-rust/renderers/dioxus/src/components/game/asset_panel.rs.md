## What this file is for
Lines: 1-13
This small file holds one function, fill_parent, that draws a game asset so it fills its parent area. It sits in the game components folder of the Dioxus renderer in the Rust shell. It has two bodies, chosen at compile time, one for native builds and one for everything else.

The imports bring in the registry, the view, the Dioxus prelude and Value. A cfg attribute on the ValueMap import compiles that import only when the native feature is off or the target is wasm, because only the second body needs it. cfg is a compile-time condition: code that fails the condition is not built at all.

fill_parent takes an asset Value, a mode string, a view and a registry, and returns a Dioxus Element.

```mermaid
flowchart LR
A[fill_parent] -->|native| B[fill_parent_atlas_panel]
A -->|web| C[atlas-panel spec]
C --> D[registry]
```

## The two compile-time bodies
Lines: 14-27
Each body is a block with its own cfg attribute. When the native feature is on and the target is not wasm, the first block runs. It ignores the registry with a let-underscore binding and calls fill_parent_atlas_panel in the crate's game module, which is defined elsewhere. The two conditions are exact opposites, so exactly one block exists in any build, and the block's value becomes the function's return value.

Otherwise the second block builds a ValueMap with the type set to atlas-panel, the asset and the mode, and renders it through the registry. In that case the generic atlas-panel pattern does the work. The rest of the crate uses this function wherever a game asset must fill its container, and the same call works in both builds.

```mermaid
stateDiagram-v2
[*] --> Native : feature native and not wasm
[*] --> Generic : any other build
Native --> [*] : fill_parent_atlas_panel
Generic --> [*] : registry render_spec
```
