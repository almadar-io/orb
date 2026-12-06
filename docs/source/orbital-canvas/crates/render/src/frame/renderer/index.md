# crates/render/src/frame/renderer

This folder holds `SharedDeviceRenderer`, the shared device painter. It draws one `GameRenderPacket` into any target texture of a wgpu device the host owns. The root module owns the pipelines and caches. Each child file adds one group of methods to it, such as sprites, clip groups, SDF batches or vector layers.

## Where it sits

It is a child of [crates/render/src/frame](../index.md), in the [render crate](../../index.md) of [orbital-canvas](../../../../../index.md). It drives the pass files in its parent folder and the 3D renderer in `scene3d/`.

```mermaid
flowchart TD
  parent[frame passes]
  mod[mod.rs]
  kids[child files]
  host[facade host]
  parent --> mod
  kids --> mod
  mod --> host
```

Arrows point from a thing to the things that use it. Every child file starts with `use super::*`, so it shares the root's imports and types.

## What it does, in plain terms

Painting a packet has two steps. First, the painter resolves every command into a `Draw` value, one variant per kind of draw: quads, particles, sprites, masked sprites, SDF runs, backdrops, target sprites and glyph runs. It does this before opening a render pass, because uploads need mutable borrows while the pass borrows the renderer immutably. Neighbouring quads and vector commands are merged into batches, and consecutive faded groups with equal settings merge.

Second, it encodes the draws into the target. A packet with backdrops is painted into an internal texture first. Clipped groups render their children into layers through the same method, and the nesting depth is counted. Vector runs are rasterized on the CPU and each run becomes one cached layer texture.

## Key concepts

- **SharedDeviceRenderer.** The painter struct. It holds the device and queue, one pipeline per kind of draw, a sprite cache and lazily created passes. Defined in [mod.rs](mod.rs.md).
- **Draw.** A private enum with one variant per resolved draw of a frame.
- **Lazy passes.** The 3D, particle, SDF, glyph and blur passes are `Option` fields, so a pass costs something only when a packet needs it.
- **Vector layer.** A run of vector commands rasterized on the CPU and drawn as one layer texture, cached by what it draws. See [vector_layers.rs](vector_layers.rs.md).
- **Clip group.** A group painted into a layer and drawn over its clip's box, through a coverage mask unless the clip is a pixel-aligned rectangle. See [clip.rs](clip.rs.md).
- **Sprite cache.** Sprite sheets and SVG rasters are uploaded once per size and evicted when stale, with a cap on sizes per SVG url. See [sprites.rs](sprites.rs.md).
- **Transient buffers.** Buffers made for one frame are kept, then released and destroyed, since the web backend never frees on drop.

## How the code is organised

| Kind | Files |
|---|---|
| Root | [mod.rs](mod.rs.md): the struct, the constructor, the main walk. |
| Pipelines and vertices | [pipelines.rs](pipelines.rs.md) (pipelines and WGSL for quads and sprites) and [vertices.rs](vertices.rs.md) (quads, fans, sprites, triangles). |
| Shapes and text | [sdf_draws.rs](sdf_draws.rs.md), [glyphs.rs](glyphs.rs.md), [vector_layers.rs](vector_layers.rs.md). |
| Layers and offscreen | [clip.rs](clip.rs.md), [backdrops.rs](backdrops.rs.md), [blur_layers.rs](blur_layers.rs.md), [targets.rs](targets.rs.md). |
| Images | [sprites.rs](sprites.rs.md). |
| Tests (real GPU) | [svg_sprite_tests.rs](svg_sprite_tests.rs.md) (also the shared harness), [sdf_tests.rs](sdf_tests.rs.md), [layer_tests.rs](layer_tests.rs.md), [vector_layer_tests.rs](vector_layer_tests.rs.md), [scene3d_canvas_tests.rs](scene3d_canvas_tests.rs.md). |

## Reading order

1. [mod.rs](mod.rs.md), for the struct and the two-step paint.
2. [pipelines.rs](pipelines.rs.md) and [vertices.rs](vertices.rs.md), for the basic draws.
3. [sprites.rs](sprites.rs.md), for images and SVG rasters.
4. [sdf_draws.rs](sdf_draws.rs.md) and [vector_layers.rs](vector_layers.rs.md), for shapes and cached layers.
5. [clip.rs](clip.rs.md) and [backdrops.rs](backdrops.rs.md), for layered effects.
6. [svg_sprite_tests.rs](svg_sprite_tests.rs.md), for how the GPU tests are built.

## For contributors

**One method group per file.** Add new behaviour as an `impl SharedDeviceRenderer` block in its own child file, started with `use super::*`, and declare it in [mod.rs](mod.rs.md).

**Resolve first, then draw.** Add a new kind of draw as a `Draw` variant, resolved before the render pass opens.

**Tests read pixels.** The test-only files render a small packet into a texture and read pixels back. Each begins by returning when no renderer can be built, so a machine without an adapter skips them. The others reuse the renderer, draw and pixel helpers from [svg_sprite_tests.rs](svg_sprite_tests.rs.md).

**Run narrow.** Run `cargo test -p orbital-canvas-render` with a name filter.
