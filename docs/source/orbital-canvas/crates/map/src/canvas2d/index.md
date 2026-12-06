# crates/map/src/canvas2d

This folder maps 2D canvas patterns to draw-command packets. It holds one mapper per pattern (the game canvas, the isometric canvas, the platformer canvas, the mini map) and the helpers those mappers share: particle emitters, text reveals, editing geometry, theme colours, backdrops and render targets, and puppet-rig meshes.

## Where it sits

It is a child of [crates/map/src](../index.md), the `src/` of the map sub-crate in [orbital-canvas](../../../../index.md). It reads packet types, the projector and skinning maths from canvas-base, and assets, atlases and text helpers from canvas-paint. The 3D mapper in the sibling `canvas3d/` folder calls into it.

```mermaid
flowchart TD
  base[canvas-base]
  paint[canvas-paint]
  c2[canvas2d]
  c3[canvas3d]
  out[MappedScene]
  base --> c2
  paint --> c2
  c2 --> c3
  c2 --> out
```

Arrows point from a thing to the things that use it. The 3D mapper imports `to_drawable_nodes` from here, and [game_canvas_2d/scene3d.rs](game_canvas_2d/scene3d.rs.md) goes the other way to show a 3D scene inside a 2D canvas.

## What it does, in plain terms

The main mapper is `game_canvas_2d`. It takes the props of a canvas-2d pattern, a tree of drawables, and walks it. For each drawable it places the shape on screen using the projection and zoom, and pushes the matching draw commands. A drawable that has not changed since the last mapping is replayed from a cache.

The other files are smaller. Single-purpose mappers read a few props, default the rest and emit a short command list. Helper files expand an emitter into plain drawables, compute a reveal for each glyph, lay out a line of editable text, swap theme colour keys for real colours, or read the props that give a scene backdrops and offscreen targets.

## Key concepts

- **Drawable.** One node of the scene tree. The mapper dispatches on its type, such as `draw-sprite`, `draw-shape`, `draw-text` or `draw-group`.
- **Gathered.** What the walk collects besides draw commands: pointer regions, measured texts, text hits and semantic nodes. Defined in [game_canvas_2d/mod.rs](game_canvas_2d/mod.rs.md).
- **Frame origin.** A named coordinate space that a top-level drawable can sit in. When an origin moves, only its own drawables are walked again. See [origin.rs](game_canvas_2d/origin.rs.md).
- **Emitter.** A particle source. Each particle is a pure function of the paint clock, the seed and the particle index, so no state is kept between frames. See [emitter.rs](emitter.rs.md).
- **Text reveal.** Glyphs that appear one after another, each with an opacity and offset that depend only on the clock. See [text_reveal.rs](text_reveal.rs.md).
- **Backdrop and render target.** A backdrop is a blurred, tinted view of what lies behind a shape. A render target is an offscreen surface a group paints into and sprites read as `target:id`. See [layer_props.rs](layer_props.rs.md).
- **Theme refs.** Colour slots and font families that name a theme key are replaced by the host theme's values. See [theme_refs.rs](theme_refs.rs.md).

## How the code is organised

| Path | What it holds |
|---|---|
| [`game_canvas_2d/`](game_canvas_2d/mod.rs.md) | The main mapper. [mod.rs](game_canvas_2d/mod.rs.md) has the entry points and the walk. Per-drawable files: [shape.rs](game_canvas_2d/shape.rs.md), [sprite.rs](game_canvas_2d/sprite.rs.md), [text.rs](game_canvas_2d/text.rs.md), [paragraph.rs](game_canvas_2d/paragraph.rs.md), [group.rs](game_canvas_2d/group.rs.md), [scene3d.rs](game_canvas_2d/scene3d.rs.md). Support: [animation.rs](game_canvas_2d/animation.rs.md), [editing.rs](game_canvas_2d/editing.rs.md), [origin.rs](game_canvas_2d/origin.rs.md), [drawable_cache.rs](game_canvas_2d/drawable_cache.rs.md), [tests.rs](game_canvas_2d/tests.rs.md). |
| Pattern mappers | [isometric_canvas.rs](isometric_canvas.rs.md), [platformer_canvas.rs](platformer_canvas.rs.md), [mini_map.rs](mini_map.rs.md). Each has a `from_props` that returns a packet. |
| Effects | [emitter.rs](emitter.rs.md) and [text_reveal.rs](text_reveal.rs.md). |
| Text editing | [edit_layout.rs](edit_layout.rs.md) computes caret and selection geometry for one shaped, bidi-reordered line. |
| Scene props | [layer_props.rs](layer_props.rs.md) (backdrops and targets) and [theme_refs.rs](theme_refs.rs.md) (theme colours and fonts). |
| Puppet rigs | [skinned_mesh_2d.rs](skinned_mesh_2d.rs.md) poses a mesh with bones and emits textured or flat triangles. The maths lives in canvas-base. |

## Reading order

1. [mini_map.rs](mini_map.rs.md), a whole mapper in a few lines.
2. [game_canvas_2d/mod.rs](game_canvas_2d/mod.rs.md), for the entry points, the walk and the dispatch on drawable type.
3. [game_canvas_2d/shape.rs](game_canvas_2d/shape.rs.md) and [text.rs](game_canvas_2d/text.rs.md), for two drawable kinds in detail.
4. [emitter.rs](emitter.rs.md) and [text_reveal.rs](text_reveal.rs.md), for clock-driven effects.
5. [layer_props.rs](layer_props.rs.md), for backdrops and render targets.
6. [game_canvas_2d/drawable_cache.rs](game_canvas_2d/drawable_cache.rs.md), for how unchanged drawables are replayed.

## For contributors

**Port, do not invent.** The game canvas mapper is an exact port of the web host. Known gaps are skipped and logged once, not drawn wrongly.

**Add a drawable in the walk.** A new drawable type needs a case in the dispatch in [game_canvas_2d/mod.rs](game_canvas_2d/mod.rs.md) and, usually, its own file beside [shape.rs](game_canvas_2d/shape.rs.md). If it needs a new kind of draw, the packet in canvas-base gains the command first.

**Keep effects stateless.** Emitters and reveals are pure functions of the clock and seed. Emitters cap live particles at 10,000.

**Tests.** The game canvas has its own [tests.rs](game_canvas_2d/tests.rs.md), and the other files carry tests beside the code. They compare packets and need no GPU. Run `cargo test -p orbital-canvas-map` with a name filter.
