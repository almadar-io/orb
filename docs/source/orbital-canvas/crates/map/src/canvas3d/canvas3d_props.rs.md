## What this file is for
Lines: 1-47

This file holds the canvas props that the 3D canvas host declares but that three of the hosts never draw, and fixes what each prop means on every host. A prop the 2D canvas already draws, such as showMinimap, backgroundImage and isLoading, keeps its 2D meaning. A prop neither 2D host draws, such as unitScale, worldWidth, worldHeight, fogOfWar, showCoordinates and showTileInfo, takes the meaning fixed here. The overlays are 2D packet commands painted after the Scene3D command they cover.

It sits in the map crate under canvas3d and works on serde_json values. It imports the glam maths types, DrawCommand and the path and text types from orbital_canvas_base::packet, and the scene model types such as Material, MeshInstance and Interaction from orbital_canvas_base::scene3d. A type alias, Fields, names a JSON map once.

A long run of constants fixes the numbers that copy the web host: the fog brightness FOG_SHADE, the selection ring radius, width, segment count and lift, the minimap size, inset, colours and viewport, and the text sizes and halo width. Colours are arrays of four f32 values, written as fractions of 255 so they match the CSS originals.

## The props struct and the fog grid
Lines: 48-118

CanvasProps3D is a struct of validated props: unit_scale, optional world width and height, an optional background image, optional fog, three overlay flags, a loading flag and an optional EditMode. It derives Debug, Clone and PartialEq, and every field uses Option where the prop may be absent, so the type says which props are optional.

FogOfWar wraps a vector of rows of booleans, with the field private so only this module builds it. Its fogged method rounds the position with js_round, which copies JavaScript Math.round, returns false for negative cells, and uses get, and_then and unwrap_or so cells outside the grid are clear instead of panicking.

canvas_props_3d reads a node that either has a props object or is the props object, then reads each prop through helpers. The helpers return Result of Option, and calls like positive(f, key)? followed by unwrap_or keep three states apart: absent, valid and invalid. editable.then_some builds the EditMode only when editing is on. map followed by transpose turns an Option of Result into a Result of Option, the usual way to apply a fallible step to an optional value.

```mermaid
flowchart LR
A[Canvas node] --> B[canvas_props_3d]
B --> C[CanvasProps3D]
C --> D[FogOfWar]
C --> E[EditMode]
```

## Bounds, unit scale and fog shading
Lines: 119-169

The impl block adds world_bounds, which replaces the drawn bounds with zero to worldWidth or worldHeight when those props are set, using Option map_or. unit_transform returns a DMat4 that scales a drawable with an id about its anchor, or the identity when it has no id or the scale is one. unit_scale_about builds that matrix as translate, scale and translate back, multiplied in order.

shade_fogged takes a mutable slice of MeshInstance and multiplies each colour and emissive value by FOG_SHADE. The colour fields are Options, so map applies the change only when they exist. backdrop_clear builds the first 2D command under a backdrop: the backgroundColor prop, else the theme ground colour, else transparent. It returns the DrawCommand::Clear variant, and its errors come from the css helper at the end of the file.

## The selection ring and the preview
Lines: 170-260

selection_ring builds a MeshInstance for the edit-mode ring. It converts the scene position into world coordinates with the interaction cell size, tessellates a ring through a function from orbital_canvas_base, maps any tessellation error into CanvasSceneError::Unsupported3DContract with map_err, and places it flat by rotating a quarter turn about x. The material is a double-sided Flat material, and struct update syntax fills the rest from Material::default.

with_preview_position returns copies of the drawable nodes with the dragged drawable moved to a new cell. preview_node matches on the node type: layer nodes copy their items and place only the matching one, groups recurse, and a plain node with the right id and a position is placed. The match uses or-patterns over string literals and a guard. placed clones a node and sets its position, so the input is never changed; the function clones because the nodes are borrowed.

```mermaid
sequenceDiagram
participant H as Host
participant W as with_preview_position
participant P as preview_node
H->>W: nodes, id, x, y
W->>P: each node
P->>P: match node type
P->>W: moved or cloned node
W->>H: new node list
```

## Overlays
Lines: 261-472

OverlayColors holds the label, halo and border colours and builds from a SceneTheme in from_theme. A closure called tone looks up a theme tone and falls back to white; the halo comes from the theme ground or black; the border is the ink tone at twenty percent.

minimap builds the 2D minimap as a vector of commands: a border quad, a ground quad, a Scissor, one quad per drawn position, a dashed-free white Path for the viewport outline, and a ResetScissor. The map extent is found with fold over the positions, or ten when nothing is drawn.

coordinate_labels projects each distinct drawn cell through view_projection, skips repeats using a seen list, and calls to_screen, which returns None for points behind the camera so those get no label. tile_info finds the id on a hovered cell by searching the cells in reverse so the later drawable wins. label builds a mono Text command with a halo. scene_number formats a coordinate the way JavaScript prints numbers.

## Field helpers and the tests
Lines: 473-865

The last helpers are small and private: present treats null as absent, bad builds an InvalidProp error from anything that implements Display, flag and positive read typed values, and backdrop, fog and css check the composite props. fog reads the grid with nested iterators, enumerate for the indices in error messages, and collect into Result so the first bad cell is reported with a path such as canvas.fogOfWar[1][1].

The tests check the defaults and error field names, editing, fog ordering, world bounds, the selection ring geometry, the preview moving only the dragged drawable, the minimap placement, labels once per cell, tile info and the backdrop clear colour. Each pairs a case with a control.

The canvas_scene3d module in this crate calls canvas_props_3d, backdrop_clear, shade_fogged and the overlay functions while it builds a scene. That caller is defined elsewhere.
