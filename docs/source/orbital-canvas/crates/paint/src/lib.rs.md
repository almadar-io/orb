## The crate root as a map
Lines: 1-12
This is the root of orbital-canvas-paint, the CPU side of drawing. Its doc comment lists the contents: text with bundled faces, shaping and layout, vector and SVG rasters, and the loading of images, sprite atlases and glTF models, all without a GPU. As in the map crate, the file contains no logic. It only declares modules.

The key idea is the path attribute on a module declaration, which makes the compiler read a module from any file. The doc comment says directories under src are organizational only, so every module is declared flat at the root and public paths stay short, such as orbital_canvas_paint::asset.

## Modules and the feature gate
Lines: 13-27
The raster group declares svg and vector. The vector module points at a mod.rs, so it is a directory with several files. The load group declares asset and atlas, the code that fetches and decodes bytes a scene names. The scene3d module is again a directory module, for what a 3D scene loads and labels.

One declaration is conditional. The cfg attribute with feature equal to system-fonts compiles the system_fonts module only when that Cargo feature is enabled, so hosts that do not want system font lookup do not pay for it. Conditional compilation removes the item before type checking, which means the module's code and dependencies are never built otherwise.

```mermaid
flowchart LR
A[crate root] --> B[svg]
A --> C[vector]
A --> D[asset]
A --> E[atlas]
A --> F[scene3d]
```

The map crate uses this crate, for example for its asset cache, as seen in the tests that call orbital_canvas_paint::asset::register_asset.
