## What this file is for
Lines: 1-100

This is a test only child module of the frame renderer. It checks, with real GPU pixel readback, that signed distance field shapes and materials draw correctly: rounded corners, arcs, polygons, time and pointer driven materials, clips, blends, transient buffer release and buffer pooling. It reuses the renderer, draw and px helpers from the sibling svg_sprite_tests module and the parent's names through use super::star.

Builders create commands. shape makes a DrawCommand::Sdf with every field filled. packet makes a 64 by 64 GameRenderPacket with time and an optional pointer. rounded, arc, polygon and with_material take a shape, then change one field through an if let on a mutable reference to the Sdf variant: matching with a mutable borrow and assigning through the dereference is how Rust edits one variant field in place. painted checks that a pixel's alpha is above 200.

```mermaid
flowchart LR
A[shape] --> B[rounded or arc]
A --> C[with_material]
B --> D[packet]
C --> D
D --> E[draw]
```

## Shape geometry tests
Lines: 102-179

Each test starts with a let else on renderer(), so a machine without a GPU skips. The tests check that a rounded rect paints inside and not outside its corners, with a zero radius control; that a bevel corner is cut straight where a round one still paints; that an arc with a sweep of pi paints half a ring and a full sweep paints the top; and that an eight point star has tips and notches where a regular octagon fills them. Each asserts specific pixels with a message that explains the expectation.

## Material input tests
Lines: 181-267

Materials are WGSL snippets defining a shade function over a Pixel. One test reads time through fract of px.time and compares two times and a repeated time. A closure at captures the renderer by mutable parameter and builds the packet. A second test reads the pointer position and expects a lit pixel only when a pointer is given. A third reads the page scroll and expects a mid value at half. sdf_shapes_keep_z_order_with_quads draws a blue quad before and after an SDF shape and checks which colour ends on top, showing the ordering the renderer preserves.

## Clips and blends
Lines: 269-377

clipped_scene builds a canvas through orbital_canvas_map::game_canvas_2d::from_props, with an optional clip value inserted into a json group. The rect clip test checks the shape is cut at the clip's edges and rounded at its corners, with a no clip control. two_circles builds two ellipses either alone or wrapped in an SdfBlend with a radius, using a match on an Option to choose between a vector of one boxed blend and a vector of two. The smooth union test checks the gap is bridged, the colours mix in the neck, and the separate control leaves the gap empty.

## Transient buffers and pooling
Lines: 379-498

One test checks transient_len is zero after each submit, and the next frame still draws the same pixel. Another creates buffers with a closure over the renderer, uses keep and release_transient from a mark, and shows a nested frame frees only its own. Pool tests use pool_len, which reads the SdfPass's pool through Option map_or: a second frame reuses the pooled buffers and draws its own data, a frame with more than MAX_INSTANCES shapes needs two buffers and shrinks back to one afterwards, and two runs of different materials in one frame get two buffers.

The file is compiled only under cfg test from the parent module and is not used by the rest of the crate.
