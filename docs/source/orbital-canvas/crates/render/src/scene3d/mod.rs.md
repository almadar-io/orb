## What this file is for
Lines: 1-3
This is the module root for the scene3d folder in the render crate. Its doc comment says the 3D renderer runs transforms, lighting, shadows, image-based lighting, transmission, glow and post-processing in shaders on the shared device.

## The submodules and re-exports
Lines: 4-12
The file declares six public submodules with pub mod: environment, glow, mipmap, post, render and transmission. Each is a separate file or folder, and pub makes them reachable by other crates. The line pub use re-exports Render3DError and Renderer3D from the render module so callers can write the short path scene3d::Renderer3D instead of reaching into render.

```mermaid
flowchart LR
A[scene3d] --> B[environment]
A --> C[glow]
A --> D[render]
A --> E[3 more modules]
D --> F[Renderer3D]
```

## How the crate uses it
Lines: 13-14
The last lines declare a tests module guarded by cfg(test), so it is compiled only when running tests and its code is absent from release builds. Code elsewhere in the crate imports Renderer3D and its error type through this root. The contents of each submodule are defined in their own files, which this file does not show.

```mermaid
stateDiagram-v2
[*] --> Compiled
Compiled --> Tested : cfg test
Compiled --> Released : normal build
```
