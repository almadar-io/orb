## What this file is for
Lines: 1-13
This is the root of the scene3d module. Its comment says the 3D scene is data: the model a canvas maps to, its meshes, skins and animation, the camera and its input. The file contains no logic. It only declares the child modules and decides what is visible from outside.

Seven pub mod lines declare animation, camera, geometry, model, skin, tessellate and view. Each one is a file or folder next to this one, and pub makes the module reachable as scene3d::name by other crates. Then three pub use lines re-export items so that callers do not need the module name: view_projection from camera, everything public in model through a glob, and Button, Pick and Scene3DView from view. A re-export is a path alias that becomes part of this module's public face.

```mermaid
flowchart LR
A[scene3d] --> B[model]
A --> C[camera]
A --> D[view]
A --> E[4 more modules]
```

## How the crate uses it
Lines: 3-13
Code elsewhere in the canvas crate refers to the 3D scene through this module. The model types arrive with a glob, the camera helper by its name, and the view types Button, Pick and Scene3DView by name. The contents of each child module are defined in their own files.
