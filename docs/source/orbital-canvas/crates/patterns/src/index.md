# crates/patterns/src

This is the source of `orbital-canvas-patterns`. It maps the scenes of the subject families to the draw-command packet: the learning canvases (algorithms, graphs, maths, physics, chemistry, biology) and the diagrams (state machines, graphs, mermaid, SVG atoms). It also holds the dispatcher that sends each render-ui pattern to its mapper. It does no GPU work.

## Where it sits

The folder is the `src/` of the `patterns` sub-crate of [orbital-canvas](../../../index.md). It builds on [canvas-base](../../base/src/index.md), [canvas-paint](../../paint/src/index.md) and [canvas-map](../../map/src/index.md), and the facade's host maps scenes through its dispatcher.

```mermaid
flowchart TD
  base[canvas-base]
  paint[canvas-paint]
  map[canvas-map]
  patterns[canvas-patterns]
  host[facade host]
  base --> patterns
  paint --> patterns
  map --> patterns
  patterns --> host
```

Arrows point from a crate to the crates that use it. Inside this folder, [scene/scene.rs](scene/scene.rs.md) calls the [diagram](diagram/index.md) and [learning](learning/index.md) mappers.

## What it does, in plain terms

A host hands the dispatcher one render-ui scene as a JSON node. The dispatcher looks at the pattern and picks a mapper. A learning pattern derives a list of shapes and a shared canvas atom paints them as draw commands. A diagram pattern lays out its nodes, edges or shapes and draws them with a pen. A 2D game canvas goes to the map crate. A canvas in 3D mode becomes a single `Scene3D` draw command, built either from the canvas mapper or from the learning 3D builder.

The dispatcher also keeps memory between maps, so a graph canvas keeps its layout and view when the scene is mapped again.

## Key concepts

- **Dispatcher.** [scene.rs](scene/scene.rs.md) with `map_scene`, `map_scene_with`, `map_scene_doc_with` and `scene_size`. Every host maps through it.
- **MappedScene.** The result: a packet plus the hits, drags and regions a host needs. Defined in canvas-map.
- **Learning canvas.** The shared atom every learning pattern draws through, fed by per-pattern mappers. See the [learning index](learning/index.md).
- **Diagram.** The SVG-drawn UI patterns ported to the Rust renderer. See the [diagram index](diagram/index.md).
- **Scene-only kind.** A kind such as mermaid that is drawn here but is not a registered pattern name.
- **Learning 3D.** A physics, biology or chemistry node in 3D mode, turned into a `Scene3D` by [learning_scene3d](scene3d/learning_scene3d/mod.rs.md). A declared prop that the web host ignores in 3D is a typed error that names it.
- **2D overlay on 3D.** [learning_overlay3d.rs](scene3d/learning_overlay3d.rs.md) draws readouts, traces and equations as 2D over the 3D scene and turns a click on a picked mesh into an event payload.

## How the code is organised

[lib.rs](lib.rs.md) declares every module flat at the root with `#[path]`, so `scene3d/learning_overlay3d.rs` is just `learning_overlay3d`.

| Folder | What it holds |
|---|---|
| [`scene/`](scene/scene.rs.md) | The dispatcher. |
| [`diagram/`](diagram/index.md) | Graph and state-machine diagrams, mermaid, SVG atoms, the orbital visualization, the positioned canvas, atlas sprites, and the scaled container. |
| [`learning/`](learning/index.md) | The learning canvas atom, its shape painter and theme, and one mapper per subject pattern. |
| `scene3d/` | [learning_scene3d/mod.rs](scene3d/learning_scene3d/mod.rs.md) (and its [tests](scene3d/learning_scene3d/tests.rs.md)) and [learning_overlay3d.rs](scene3d/learning_overlay3d.rs.md). |

## Reading order

1. [lib.rs](lib.rs.md), for the module map.
2. [scene/scene.rs](scene/scene.rs.md), to see how a pattern is routed.
3. [learning/index.md](learning/index.md), then [learning/canvas.rs](learning/canvas.rs.md), for the shared atom.
4. [diagram/index.md](diagram/index.md), then [diagram/draw.rs](diagram/draw.rs.md), for the pen.
5. [scene3d/learning_scene3d/mod.rs](scene3d/learning_scene3d/mod.rs.md), for the 3D modes.

## For contributors

**Add a pattern in two places.** As the [crate index](../../../index.md) says, a new pattern needs a mapper and a dispatcher entry. Put it in `learning/` or `diagram/`, then route it in [scene.rs](scene/scene.rs.md).

**Ports stay twins.** These mappers are ports of web components such as GraphView and AvlStateMachine. Layout code is deterministic, for example the force simulation has its random jitter removed, so a scene is stable.

**Typed errors, no silent drops.** A declared prop that a 3D mode cannot draw returns an error naming it.

**Tests.** Dispatcher tests in [scene.rs](scene/scene.rs.md) cover each route. Run `cargo test -p orbital-canvas-patterns` with a name filter.
