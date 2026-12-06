# crates/patterns/src/diagram

This folder maps the SVG-drawn diagram patterns of the web UI package onto the Rust 2D renderer. It covers graph and state-machine diagrams, mermaid code fences, decorative SVG atoms, the orbital visualization, the positioned floor-plan canvas, atlas sprites and the scaled container. The learning canvases are left to the sibling [learning](../learning/index.md) folder.

## Where it sits

It is a child of [crates/patterns/src](../index.md) in [orbital-canvas](../../../../index.md). The dispatcher in `scene/` calls it, and it imports the theme from the learning folder and packet types from canvas-base.

```mermaid
flowchart TD
  draw[draw.rs pen]
  layered[layered.rs]
  states[state_views.rs]
  mermaid[mermaid.rs]
  scene[scene dispatcher]
  draw --> states
  layered --> states
  layered --> mermaid
  states --> scene
  mermaid --> scene
```

Arrows point from a file to the files that use it. [state_views.rs](state_views.rs.md) leans on [draw.rs](draw.rs.md) for the pen and on [state_machine.rs](state_machine.rs.md) for the layout and drawing. [mermaid.rs](mermaid.rs.md) asks [layered.rs](layered.rs.md) for a layout.

## What it does, in plain terms

Each file is the Rust twin of one web component. A file reads the pattern's props, lays things out in scene units, and draws with a shared pen. The pen scales scene units to packet units with one transform and resolves every colour through the scene's theme.

Layout is computed here, in code that is deterministic. State machines and mermaid flowcharts use a layered layout (the web used the ELK library, which has no Rust build here). The graph view uses a force simulation with its random jitter removed.

## Key concepts

- **Pen.** The one drawing helper every diagram mapper uses. It also maps a CSS variable colour such as `var(--color-primary)` to the tone it feeds. See [draw.rs](draw.rs.md).
- **Layered layout.** A Sugiyama-style layout: cycle breaking, longest-path layers, dummy chains for long edges, barycenter ordering and orthogonal routing. See [layered.rs](layered.rs.md).
- **State machine view.** One drawing routine serves `state-machine-view`, `jazari-state-machine` (gear nodes) and `state-graph`, and can show the active state, fired transition and visited path. See [state_machine.rs](state_machine.rs.md).
- **Graph view.** Nodes and edges placed by a force simulation or a static flow, tree or radial layout. See [graph_view.rs](graph_view.rs.md) and [graph_layout.rs](graph_layout.rs.md).
- **Mermaid.** Flowcharts and state diagrams are drawn natively. Every other mermaid kind is refused with a declared error so the host keeps showing the fence as code. See [mermaid.rs](mermaid.rs.md).
- **Atlas image and panel.** Sprites cut from a packed sheet, drawn as a fitted image, a nine-slice frame or a repeated tile. See [atlas_sprites.rs](atlas_sprites.rs.md).
- **Effect glyph.** The glyph table for the effect operator component: an operator's own glyph, else its category glyph, else a dashed unknown mark. See [effect_glyph.rs](effect_glyph.rs.md).

## How the code is organised

| Kind | Files |
|---|---|
| Root | [mod.rs](mod.rs.md) maps the patterns to files. |
| Drawing and layout | [draw.rs](draw.rs.md), [layered.rs](layered.rs.md), [graph_layout.rs](graph_layout.rs.md). |
| State machines and graphs | [state_machine.rs](state_machine.rs.md), [state_views.rs](state_views.rs.md), [graph_view.rs](graph_view.rs.md), [effect_glyph.rs](effect_glyph.rs.md). |
| Text diagrams | [mermaid.rs](mermaid.rs.md). |
| Visual components | [svg_atoms.rs](svg_atoms.rs.md), [orbital_viz.rs](orbital_viz.rs.md), [pattern_tile.rs](pattern_tile.rs.md), [atlas_sprites.rs](atlas_sprites.rs.md). |
| Containers | [positioned_canvas.rs](positioned_canvas.rs.md) (an editable floor plan) and [scaled_diagram.rs](scaled_diagram.rs.md) (shrinks a diagram to fit its width). |

## Reading order

1. [mod.rs](mod.rs.md), for the list of patterns and their files.
2. [draw.rs](draw.rs.md), for the pen every file uses.
3. [svg_atoms.rs](svg_atoms.rs.md), for the simplest mappers.
4. [layered.rs](layered.rs.md), for the layout engine.
5. [state_machine.rs](state_machine.rs.md) and [state_views.rs](state_views.rs.md), for the state diagrams.
6. [mermaid.rs](mermaid.rs.md), for a parser plus a layout plus a paint.

## For contributors

**Stay a twin.** Each file names the web component it ports. Keep the same drawing and hit behaviour, for example a tap on a graph node runs the hover callback and then the click callback, as on the web.

**Draw through the pen.** Colours resolve through the scene's theme, so use the pen and theme rather than literal colours.

**Keep layouts deterministic.** A scene must map to the same picture each time. [graph_layout.rs](graph_layout.rs.md) removes the jitter of the web simulation for this reason.

**Add a pattern.** Write the mapper here, declare it in [mod.rs](mod.rs.md), and add an entry in the dispatcher in [scene/scene.rs](../scene/scene.rs.md). Run `cargo test -p orbital-canvas-patterns` with a name filter.
