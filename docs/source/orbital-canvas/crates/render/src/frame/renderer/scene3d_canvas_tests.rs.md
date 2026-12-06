## What this file is for
Lines: 1-28

This is a test only child module of the frame renderer. It checks, with a real GPU readback, that authored 3D scenes paint pixels, both as a whole canvas and embedded inside a 2D canvas. It imports the parent's names with use super::star and takes the renderer and draw helpers from the sibling svg_sprite_tests module.

The first test builds a scene as a serde_json json! value, maps it with orbital_canvas_patterns::scene::map_scene, draws it into a 64 pixel texture and counts red pixels with chunks_exact and filter. The renderer returns None when no GPU is present, and the test then returns early.

## Helpers for embedded scenes
Lines: 30-75

embedded builds a canvas node containing a draw-scene3d sphere, merging extra fields into it through the Value indexing and as_object, and optionally sets a canvasTheme. map_at calls orbital_canvas_map::game_canvas_2d::from_canvas_node_in_viewport_at to map the node at a given epoch time. painted lists pixels with non zero alpha using enumerate, filter and map. bounds folds the points into a bounding box with fold, which threads an accumulator through an iterator.

```mermaid
flowchart LR
A[embedded node] --> B[map_at]
B --> C[draw]
C --> D[painted]
D --> E[bounds]
```

## Embedded scene tests
Lines: 77-236

One test checks the sphere paints inside its rect only and is a lit red at the centre. Another checks a palette name in the theme colours the mesh green. A third checks scrolled moves the scene up by the scroll amount while columns stay equal. spinning_box adds a keyframe animation, and a test shows two different times give different pixels while the same time repeats exactly, with a static scene as the control. The destructuring let (Some(a), Some(b), Some(again)) = tuple else shows a pattern over a tuple of Options.

The last test uses the TargetStore test accessors entry_count and textures_created to show a plain scene creates no target, and an embedded scene reuses one target of at most two textures over five frames. This ties to the double buffered slots in the render_target module. The file is compiled only under cfg test and nothing else uses it.
