## The crate root and its map
Lines: 1-9
This is the root of orbital-canvas-base. The doc comment describes the crate as what a canvas draws, expressed as data and pure maths: the draw-command packet, motion, projection, the 3D scene model and camera, colours, shader checks and mapper diagnostics. It says the crate has no GPU and no fonts, so any host can use it.

A second paragraph explains the layout. Directories under src are only organizational. Every module is declared here at the crate root with a path attribute, so public paths stay flat and this file is the single map of where each module lives.

The first item is a public const, PORTABLE_MAX_TEXTURE_SIDE, set to 2048 as a u32. It is the largest texture side every host can allocate, based on the downlevel limit of WebGL2, and canvases size their own rasters within it.

## Modules declared with path attributes
Lines: 10-44
Each module is declared with a path attribute followed by a pub mod line. Normally Rust finds a module named fx_projection in a file called fx_projection.rs or in a directory with a mod.rs, beside the declaring file. The path attribute overrides that, so a module can live in any subdirectory while keeping a short public name. This is the idea the header describes: files are grouped by folder, but users write crate::packet and crate::animate, not the folder path.

The groups are labelled with comments. Scene holds fx_projection, packet, path_data, targets and scene_doc, what one frame draws. Motion holds animate, whose file is a mod.rs inside motion/animate, plus morph and spring. Geometry holds projector, skinning_2d and transform. Scene3d and shaders are declared from their own mod.rs files, the 3D scene as data and WGSL source assembled from parts.

```mermaid
flowchart LR
A[Crate root] --> B[scene]
A --> C[motion]
A --> D[geometry]
A --> E[scene3d]
A --> F[shaders]
A --> G[support]
```

## Support modules and re-export
Lines: 46-57
The last group is support, shared by every layer above. It starts with pub use orbital_core_base::color. A pub use re-exports an item from another crate, so users of this crate can write crate::color without depending directly on the upstream crate. The color module itself is defined elsewhere, in orbital_core_base.

The remaining support modules, contrast, diagnostics, exact_ints, faces and shader_check, are declared with path attributes into the support folder. Because each is pub, other crates in the canvas workspace can reach them as top level modules of this crate. The files for these modules are not shown here, so nothing more can be said about what they hold than their names and the header comment suggest.

```mermaid
flowchart LR
A[orbital_core_base] -->|pub use| B[color]
B --> C[Crate root]
D[contrast] --> C
E[diagnostics] --> C
F[3 more modules] --> C
```
