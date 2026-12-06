# crates/map/src

This is the source of `orbital-canvas-map`. It maps a render-ui canvas scene to the draw-command packet for every pattern that is not a subject family: the 2D canvas with its drawables, layers, emitters and text reveals, and the 3D canvas. No GPU is involved. The output is data a renderer can paint later.

## Where it sits

The folder is the `src/` of the `map` sub-crate of [orbital-canvas](../../../index.md). It uses the packet and 3D model from [canvas-base](../../base/src/index.md) and asset and text helpers from canvas-paint. `canvas-patterns` builds on it, and the facade's host calls it.

```mermaid
flowchart TD
  base[canvas-base]
  paint[canvas-paint]
  map[canvas-map]
  patterns[canvas-patterns]
  base --> map
  paint --> map
  map --> patterns
```

Arrows point from a crate to the crates that use it. Inside this folder, [canvas2d](canvas2d/index.md) and `canvas3d` are the two mapper groups, and `scene` holds the shared output and error types.

## What it does, in plain terms

A host gives the crate the props of a canvas node as JSON. The 2D mapper walks the tree of drawables (sprites, shapes, text, groups, emitters), places each one on screen, and pushes draw commands into a `GameRenderPacket`. Along the way it gathers what a host needs to react to input: pointer regions, measured text, text hit lines and accessibility nodes.

The 3D mapper reads a canvas node whose mode is 3d and builds a retained `Scene3D`: camera, lights, grid, meshes and models. Anything the pattern declares that the mapper does not draw becomes a typed error that names the field. It is never dropped silently.

Both mappers return one error type, `CanvasSceneError`, and one result type, `MappedScene`.

## Key concepts

- **Mapper.** A function from a pattern's JSON props to a packet. The simplest ones, such as [mini_map.rs](canvas2d/mini_map.rs.md) and [platformer_canvas.rs](canvas2d/platformer_canvas.rs.md), are a single `from_props`.
- **MappedScene.** The packet plus the records a host needs to turn a tap, drag or key into an event: hits, drags, pointer regions, measured text and semantic nodes. Defined in [scene.rs](scene/scene.rs.md).
- **CanvasSceneError.** The one error enum for a scene that cannot be mapped. Defined in [error.rs](scene/error.rs.md).
- **Drawable.** One entry of a canvas's list, such as `draw-sprite`, `draw-shape` or `draw-text`. The 2D mapper dispatches on its type.
- **Prepared document.** A canvas node prepared once so many clock values can be mapped later, with unchanged drawables replayed from a cache. See [game_canvas_2d/mod.rs](canvas2d/game_canvas_2d/mod.rs.md).
- **Scene3D.** The retained 3D scene that [canvas_scene3d/mod.rs](canvas3d/canvas_scene3d/mod.rs.md) builds from a canvas node.
- **Paint clock.** Effects such as emitters and text reveals are pure functions of the clock, so the same clock gives the same frame.

## How the code is organised

[lib.rs](lib.rs.md) declares every module at the crate root with `#[path]`, so public paths stay flat even though files live in folders.

| Folder | What it holds |
|---|---|
| [`canvas2d/`](canvas2d/index.md) | The 2D mappers: the [game canvas](canvas2d/game_canvas_2d/mod.rs.md) tree, [isometric](canvas2d/isometric_canvas.rs.md), [platformer](canvas2d/platformer_canvas.rs.md) and [mini map](canvas2d/mini_map.rs.md) patterns, plus [emitters](canvas2d/emitter.rs.md), [text reveals](canvas2d/text_reveal.rs.md), [layer props](canvas2d/layer_props.rs.md) and [theme refs](canvas2d/theme_refs.rs.md). |
| `canvas3d/` | [canvas3d_props.rs](canvas3d/canvas3d_props.rs.md) fixes the meaning of canvas props the 3D host declares. `canvas_scene3d/` ([mod.rs](canvas3d/canvas_scene3d/mod.rs.md)) turns a 3D canvas node into a scene, with [fields](canvas3d/canvas_scene3d/fields.rs.md), [material](canvas3d/canvas_scene3d/material.rs.md), [stage](canvas3d/canvas_scene3d/stage.rs.md), [flat](canvas3d/canvas_scene3d/flat.rs.md), [models](canvas3d/canvas_scene3d/models.rs.md) and [walk](canvas3d/canvas_scene3d/walk.rs.md). |
| `scene/` | [scene.rs](scene/scene.rs.md) (the mapped output and interaction records) and [error.rs](scene/error.rs.md). |

## Reading order

1. [lib.rs](lib.rs.md), for the module table.
2. [scene/scene.rs](scene/scene.rs.md), to see what a mapper hands back.
3. [canvas2d/mini_map.rs](canvas2d/mini_map.rs.md), the smallest mapper.
4. [canvas2d/index.md](canvas2d/index.md), then [game_canvas_2d/mod.rs](canvas2d/game_canvas_2d/mod.rs.md), for the main walk.
5. [canvas3d/canvas_scene3d/mod.rs](canvas3d/canvas_scene3d/mod.rs.md), then [stage.rs](canvas3d/canvas_scene3d/stage.rs.md), for the 3D scene.

## For contributors

**No GPU here.** This crate maps data to data. Painting belongs to canvas-render, as the [crate index](../../../index.md) says.

**Match the web host.** The 2D mapper is an exact port of the web host, and its header lists known gaps that are skipped and logged once rather than drawn wrongly. Keep that rule: log a gap, never draw it wrongly.

**Typed errors for undeclared props.** If a 3D prop is not drawn, return an error that names the field. Do not skip it.

**Tests.** Test modules sit beside the code, for example [game_canvas_2d/tests.rs](canvas2d/game_canvas_2d/tests.rs.md) and [canvas_scene3d/tests.rs](canvas3d/canvas_scene3d/tests.rs.md). They compare packets, so they need no GPU. Run `cargo test -p orbital-canvas-map` with a name filter.
