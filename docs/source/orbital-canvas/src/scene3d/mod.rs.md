## What this file is for
Lines: 1-3
This module gathers the 3D pieces of the canvas under one path. The doc comment says it is real 3D: the retained scene as data, with a camera and its input, comes from orbital-canvas-base, glTF models and labels come from orbital-canvas-paint, and the GPU renderer comes from orbital-canvas-render.

## Three sources, one namespace
Lines: 5-8
The first pub use re-exports everything from orbital_canvas_base::scene3d with a glob. A glob re-export forwards every public name, so Scene3D, Camera and the view types appear here without being listed. The second takes the gltf and label modules from the paint crate. The third lists environment, glow, mipmap, post, render, transmission, Render3DError and Renderer3D from the render crate.

This keeps the data layer, the asset layer and the GPU layer in separate crates, which lets the data types be used without a GPU, while callers still see a single scene3d module.

```mermaid
flowchart LR
  A[base scene3d] --> D[scene3d]
  B[paint gltf label] --> D
  C[render Renderer3D] --> D
```

## How the crate uses it
Lines: 9-9
Other files in the crate reach 3D through this path. The web3d module imports Button, Pick, Scene3D and Scene3DView from crate::scene3d and uses crate::scene3d::view and crate::scene3d::Camera. The module itself is declared public in the crate root.
