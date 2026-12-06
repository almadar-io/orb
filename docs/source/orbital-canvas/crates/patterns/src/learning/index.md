# crates/patterns/src/learning

This folder maps the learning canvases to draw commands. Each subject pattern (algorithms, graphs, maths, physics, chemistry, biology, and the declarative learning canvas itself) has a mapper that derives a list of shapes from its props. One shared canvas atom then fits those shapes into the viewport and paints them.

## Where it sits

It is a child of [crates/patterns/src](../index.md) in [orbital-canvas](../../../../index.md). The dispatcher in `scene/` routes learning patterns here. The [diagram](../diagram/index.md) folder reuses the theme defined here.

```mermaid
flowchart TD
  mappers[pattern mappers]
  canvas[canvas.rs atom]
  shape[shape.rs painter]
  theme[theme.rs]
  scene[scene dispatcher]
  mappers --> canvas
  shape --> canvas
  theme --> canvas
  canvas --> scene
```

Arrows point from a thing to the things that use it. The mappers derive `LearningShape` values. [shape.rs](shape.rs.md) is the one place a shape becomes draw commands, and [theme.rs](theme.rs.md) resolves tones and weights.

## What it does, in plain terms

A learning pattern arrives as props: bars and slots for an algorithm, bodies and constraints for physics, atoms and bonds for chemistry, bands and a DNA helix for biology. The pattern's mapper turns them into shapes in canvas pixels. It does the layout here, so the shared atom stays simple.

The atom, `LearningCanvas`, adds the readout chips and trace panels it derives itself, fits the whole scene to the host viewport, and paints each shape. These mappers are ports of web components, and each lesson names the component it ports. The 3D modes of physics, biology and chemistry are refused here with an error. The 3D versions are built in the sibling `scene3d` folder of the patterns crate.

## Key concepts

- **LearningCanvas atom.** The one canvas every learning molecule renders through: shapes, readouts and traces, fitted to the viewport. See [canvas.rs](canvas.rs.md).
- **Shape.** One drawable record that a mapper derives. [shape.rs](shape.rs.md) is the single place a shape becomes draw commands, the twin of the web `drawShape`.
- **Mapper.** A per-pattern file that derives shapes from props, such as [math_canvas.rs](math_canvas.rs.md) (grid, axes, curves, vectors) or [chemistry_canvas.rs](chemistry_canvas.rs.md) (atoms, bonds, reaction arrows).
- **Theme axes.** Tones and weights come from a built-in heritage theme in light and dark, or from a `canvasTheme` the host has resolved. See [theme.rs](theme.rs.md).
- **Force simulation.** The graph canvas places nodes with a port of the d3-force simulation, and [quadtree.rs](quadtree.rs.md) ports d3-quadtree so nodes are visited in the same order as d3.
- **Deterministic layout.** The algorithm graph canvas offers four deterministic layouts. See [algo_graph_canvas.rs](algo_graph_canvas.rs.md).

## How the code is organised

| Kind | Files |
|---|---|
| Root | [mod.rs](mod.rs.md) lists the mappers and the shared canvas. |
| Shared atom | [canvas.rs](canvas.rs.md), [shape.rs](shape.rs.md), [theme.rs](theme.rs.md). |
| Declarative | [learning_canvas.rs](learning_canvas.rs.md) draws authored shapes as given. |
| Subject mappers | [algorithm_canvas/](algorithm_canvas/mod.rs.md), [algo_graph_canvas.rs](algo_graph_canvas.rs.md), [graph_canvas/](graph_canvas/mod.rs.md), [math_canvas.rs](math_canvas.rs.md), [physics_canvas/](physics_canvas/mod.rs.md), [chemistry_canvas.rs](chemistry_canvas.rs.md), [biology_canvas/](biology_canvas/mod.rs.md). |
| Support | [quadtree.rs](quadtree.rs.md). |
| Tests | Beside the larger mappers: [algorithm_canvas/tests.rs](algorithm_canvas/tests.rs.md), [biology_canvas/tests.rs](biology_canvas/tests.rs.md), [graph_canvas/tests.rs](graph_canvas/tests.rs.md), [physics_canvas/tests.rs](physics_canvas/tests.rs.md) and [physics_canvas/particle_tests.rs](physics_canvas/particle_tests.rs.md). |

## Reading order

1. [mod.rs](mod.rs.md), for the list of mappers.
2. [canvas.rs](canvas.rs.md), for the atom everything shares.
3. [shape.rs](shape.rs.md), to see shapes become draw commands.
4. [learning_canvas.rs](learning_canvas.rs.md), the simplest mapper.
5. [math_canvas.rs](math_canvas.rs.md) or [algorithm_canvas/mod.rs](algorithm_canvas/mod.rs.md), for a derived layout.
6. [graph_canvas/mod.rs](graph_canvas/mod.rs.md) and [quadtree.rs](quadtree.rs.md), for the force simulation.

## For contributors

**Derive here, paint in one place.** A mapper derives shapes in canvas pixels and passes them to the atom. Do not add drawing code to a mapper. Anything new to paint goes in [shape.rs](shape.rs.md).

**Match the web component.** Each mapper is a port. Keep its paint order and auto-fit view the same, and keep the d3 ports operation for operation so results match.

**Themes come from the host.** Colours resolve through the theme axes, not literals, so a surface that cannot evaluate CSS still gets the right tones.

**Add a subject.** Add a mapper file, declare it in [mod.rs](mod.rs.md), and route it in the dispatcher in [scene/scene.rs](../scene/scene.rs.md). Run `cargo test -p orbital-canvas-patterns` with a name filter.
