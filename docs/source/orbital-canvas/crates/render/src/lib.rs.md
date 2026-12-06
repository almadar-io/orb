## What this file is for
Lines: 1-11
This is the crate root of orbital-canvas-render, the GPU side of drawing on wgpu. The doc comment lists what lives here: the shared device, the frame painter with its quads, sprites, vector layers, SDF shapes, glyph runs, backdrops, render targets and particles, the 3D renderer, and the host for the gpu operators.

The file contains no logic. It is a map, and the doc comment says so: directories under src are organizational only, and every module is declared once here.

## Modules declared with a path attribute
Lines: 12-30
Each module is declared with a path attribute that points at a file inside a subdirectory, then a pub mod line. The path attribute tells the compiler which file holds the module body, so the module name and the directory layout are decoupled. The effect is that public paths stay flat, for example crate::sdf and crate::texture, even though the files sit under frame.

The error module is declared first and its RendererError and Result are re-exported with pub use, so callers write one short path for the error type. The device module holds the one device every painter shares. The frame group holds backdrop, glyph_atlas, particles, render_target, renderer, sdf and texture, each one part of painting one packet into a target.

```mermaid
flowchart LR
A[lib root] --> B[error]
A --> C[device]
A --> D[frame modules]
A --> E[scene3d]
A --> F[gpu]
```

## The 3D renderer and the gpu host
Lines: 31-38
The last two modules are scene3d, the 3D renderer, and gpu, the host that serves the gpu operators. Both are declared as mod.rs files in their own directories, so they can hold submodules of their own.

The comments above each group of declarations (device, frame, scene3d, gpu) act as headings. Visibility is pub on every module, so downstream crates can reach any of them. The rest of the crate refers to its siblings through the crate root, and this file is the single place to learn where a module lives.
