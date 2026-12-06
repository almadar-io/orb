## The crate root as a map
Lines: 1-12
This is the root of the orbital-canvas-map crate. Its doc comment says the crate maps a render-ui scene to the draw-command packet for every pattern that is not a subject family: the 2D canvas, its drawables, layers, emitters and text reveals, and the 3D canvas, with no GPU involved. The file contains no logic at all, only module declarations, and so it works as the single table of contents for the crate.

The idea it shows is the path attribute on a module. Normally the module named error is looked up as error.rs or error/mod.rs next to the declaring file. With the path attribute the declaration points at any file, here scene/error.rs. The doc comment states the consequence: directories under src are only organizational, while every module is declared at the root, so public paths such as orbital_canvas_map::error stay flat no matter where the file lives. The pub keyword on each declaration makes the module part of the public API.

The first group is scene, holding the error module and the scene module. The error module defines the error enum for a scene that cannot be mapped, and the scene module defines the mapped output and the interaction records a host needs to turn a tap into an event.

```mermaid
flowchart LR
A[crate root] --> B[scene]
A --> C[canvas2d]
A --> D[canvas3d]
```

## The 2D and 3D module groups
Lines: 13-40
The canvas2d group declares ten modules: edit_layout, emitter, game_canvas_2d, isometric_canvas, layer_props, mini_map, platformer_canvas, skinned_mesh_2d, text_reveal and theme_refs. Notice that game_canvas_2d points at a mod.rs inside a directory, so that module is itself a tree of files, while the others are single files. The names tell what each maps, such as the mini map or the platformer canvas, but their contents are defined in their own files, not here.

The canvas3d group declares two modules, canvas3d_props and canvas_scene3d. The second is again a directory module, and it is the one that holds the conversion of a 3D canvas node into a scene, the code whose walk and tests appear in neighbouring files.

Other code in the crate reaches these modules through crate-root paths. For example the scene module refers to crate::game_canvas_2d and the error module to crate::skinned_mesh_2d, which only works because every module is declared flat at this root. Downstream crates depend on this crate by importing from these flat public paths.
