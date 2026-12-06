## What this file is for and its constants
Lines: 1-97

This file draws 2D drawables laid flat in a 3D scene: shapes, text, layers and fx layers, outlined and lifted off the ground. It is a child of canvas_scene3d and starts with use super::*, so it shares the parent's imports and the field readers from fields.rs. Its items are pub(super), visible to the parent and its siblings.

The first block is a set of constants. SHAPE_KEYS, TEXT_KEYS, LAYER_KEYS and FX_LAYER_KEYS are slices of string slices, the keys each drawable type may carry. SHAPE_TRACKS lists the shape props a keyframe can animate. The numeric constants copy the web host's choices: shapes lift 0.02 off the ground, strokes sit 0.001 above their fill so the two never fight for depth, a ring is 0.08 wide with 32 segments, a cell fill is 0.95 wide, decals and placeholders have their own lifts, and labels sit 1.2 above their position at a font size of 0.32. PATH_TOLERANCE is computed from TILE_WIDTH at compile time, as a constant expression.

## Outlines and materials
Lines: 98-258

Outline is a struct with a colour and a width, and its instance method builds a MeshInstance with a basic material drawn on the back face only, which produces a shell around a mesh. The outline function reads an authored outline object, with a default colour and width, or else builds one from the theme when the theme's outline is above zero, using the ink tone. A match with a guard, None if theme.outline > 0.0, picks the branch.

flat_material builds an unlit, double-sided material from a Flat flag set. flat_instance wraps a mesh, a transform and a material as a MeshInstance with shadows off. shadow_of reads a shape's shadow, and returns Some only when the blur is above zero and the colour is not transparent. merged joins two meshes by extending the vectors and adding an index offset to the second set of indices. lay_flat is a quarter turn about x, because flat shapes are built in the XY plane and laid on the ground.

opt_css reads an optional colour with alpha. tess returns a closure, written as impl Fn with a lifetime bound, that turns a tessellation error into a scene error. Returning a closure with impl Fn avoids a boxed type, and move captures the owned copy of the label.

```mermaid
flowchart LR
A[Outline] --> B[instance]
C[flat_material] --> D[flat_instance]
E[merged] --> F[MeshData]
```

## Animations and sprite sources
Lines: 259-335

shape_animation validates the keyframe object a shape may carry. It requires a positive durationMs, a non-empty keyframes array, and an at value in each frame. Each key in a frame is matched: colours are parsed, at and the allowed tracks must be numbers, three tracks are reported as not yet drawn through undrawn, and anything else is not a declared keyframe prop. A match arm with a guard, track if SHAPE_TRACKS.contains(&track), tests membership in the constant list.

frame_rect reads an x, y, w, h rectangle of image pixels and requires a positive size. Source is an enum with three cases, a rectangle, the whole image, or Pending when an atlas is still loading, and it says where a flat sprite's pixels come from.

## Flat sprites
Lines: 336-538

The impl block adds methods to Walk. paint_clock returns the wall clock, else the canvas clock, else zero, using Option or and unwrap_or. sprite_fallback draws a tan box when an asset cannot be resolved.

flat_sprite is the long one. The anchor decides if the sprite is a ground decal, lying on the floor from a corner, or a camera-facing billboard. It resolves the source: an explicit frame, else an atlas, where a sprite sheet with an animation name picks a frame from the clock and marks the scene animated, and a named sprite looks up its rectangle. Failures name the field and the atlas url. Dimensions come from the loaded image, with a placeholder drawn grey while loading and red on failure. Width and height are computed for decals and billboards, and the transform combines translation, rotation and lay_flat.

A closure called quad builds the quad mesh, applying rotation for billboards, and returns a Result with an explicit type through Ok::<_, CanvasSceneError>. Last, the uv rectangle is computed, flipped if requested, and a nearest-sampled cutout material is pushed.

```mermaid
stateDiagram-v2
[*] --> Resolve
Resolve --> Placeholder : loading or failed
Resolve --> Quad : image ready
Placeholder --> [*]
Quad --> [*]
```

## Shapes
Lines: 539-846

shape draws a 2D shape on the ground. It refuses props not yet drawn, such as gradients and blur, parses blendMode and anchor, and applies an optional animation by cloning the fields and inserting each sampled track value from drawable_track. The variable animated is declared without a value and assigned in one branch, which Rust allows when each path assigns it before use, so the reference view can borrow from it.

The shape name selects its own keys through a match, and keys of other shapes are errors. Then a match builds a body mesh and an optional edge mesh for each of cell, rect, ellipse, poly and path. Ellipses with only a stroke become rings, filled and stroked ones get a ring around the body, polygons read an array of points, and a path parses SVG data with parse_path_data, flattens it with PATH_TOLERANCE, fills with the nonzero rule and strokes it.

The result is placed with an offset, a pivot and a rotation, and a shadow becomes a glow copy of the merged meshes. The body then the edge are pushed, the edge lifted by STROKE_LIFT. The paint closure converts a colour into a flat material with its alpha folded into opacity.

```mermaid
flowchart LR
A[Check keys] --> B[Match shape]
B --> C[Body mesh]
B --> D[Edge mesh]
C --> E[Place and paint]
D --> E
```

## Text, first half
Lines: 847-900

text draws a label as a camera-facing quad 1.2 above its position. It checks the keys and refuses any anchor other than center. The colour defaults to white. A font string goes through parse_text_font from the 2D mapper and is converted from pixels to cells using TILE_WIDTH, and the weight decides bold. The align prop is a match that gives a horizontal shift of zero, half or minus half of the label width.

## Text, second half and baseline
Lines: 901-956

The baseline prop accepts middle, alphabetic, top and bottom, and reports hanging and ideographic as not yet drawn. Opacity and the offsets are read, and empty text draws nothing. The function builds a LabelStyle with a black halo, calls label from the paint crate to get a shaped label with its ascent, descent and sizes, and computes the vertical shift from the baseline. The quad is translated by the alignment, offsets and shift, and a billboard flat material uses the label's key as its texture.

## Layers
Lines: 957-998

layer draws each item of a sprite, shape or text layer as the matching atom. It checks that items is an array, that each item is an object of the right type, and sets self.pick_id to the item's own id, falling back to the outer id, so a click is attributed to the item. The outer id is restored after each item, and the result is checked after the restore with drawn? so an error does not leave the wrong id set.

## Fx layers and how the crate uses this file
Lines: 999-1029

fx_layer draws an effects layer. It validates keys, adds the host defaults with with_host_defaults, marks the scene animated when there are items, and expands the layer into pieces using expand_layer from orbital_canvas_base::fx_projection on the page clock. Each piece is then drawn through self.drawable, defined in the walk module, so effects are built from the same atoms as other drawables.

The walker in the parent module calls shape, text, sprite_fallback, flat_sprite, layer and fx_layer, and the constants and helpers here are shared by models.rs and the parent through the glob imports.
