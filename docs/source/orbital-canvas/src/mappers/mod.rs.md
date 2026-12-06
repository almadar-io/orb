## What this file is for
Lines: 1-2
This module is a re-export hub for the mappers. A mapper turns the props of a pattern, such as a canvas or a diagram, into a GameRenderPacket, which is the display list the renderer draws. The doc comment names the two source crates: orbital-canvas-map for the generic canvases and orbital-canvas-patterns for the subject families with the dispatcher.

## The generic canvas mappers
Lines: 4-7
A pub use with braces re-exports many modules from orbital_canvas_map in one statement: canvas3d_props, canvas_scene3d, edit_layout, emitter, error, game_canvas_2d, isometric_canvas, layer_props, mini_map, platformer_canvas, skinned_mesh_2d and text_reveal. The names become paths under this crate's mappers module, so other files write crate::mappers::game_canvas_2d. This shows how modules and visibility work: the code lives upstream and the crate chooses the public name.

```mermaid
flowchart LR
  A[orbital_canvas_map] --> C[mappers]
  B[orbital_canvas_patterns] --> C
  C --> D[SceneHost]
  C --> E[web3d]
```

## The pattern family mappers and their users
Lines: 8-8
The second pub use takes diagram, learning, learning_overlay3d, learning_scene3d and scene from orbital_canvas_patterns. The scene module holds the PointerRegion and Emit types that the host tests build. The web3d module in this crate calls canvas_scene3d, canvas3d_props and the learning mappers through this hub, and the host tests call game_canvas_2d::prepare_doc through it.
