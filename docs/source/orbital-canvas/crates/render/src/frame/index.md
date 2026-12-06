# crates/render/src/frame

This folder is the frame painter of the GPU renderer. It paints one `GameRenderPacket` into a target texture. The files here are the individual passes (SDF shapes, glyph text, particles, backdrop blur, render targets and texture transfer). The `renderer/` folder holds the painter that resolves a packet's commands and drives those passes.

## Where it sits

It is a child of [crates/render/src](../index.md) in [orbital-canvas](../../../../index.md). [renderer](renderer/index.md) calls the passes, and the passes share the device from `device/`. Vector rasterizing and text shaping come from [canvas-paint](../../../paint/src/index.md).

```mermaid
flowchart TD
  paint[canvas-paint]
  passes[pass files]
  renderer[renderer/]
  scene3d[scene3d/]
  paint --> passes
  passes --> renderer
  scene3d --> renderer
```

Arrows point from a thing to the things that use it. The renderer encodes `Scene3D` commands first, then resolves the rest into draws.

## What it does, in plain terms

Each pass paints one kind of mark. SDF shapes (rounded rects, capsules, arcs, polygons, stars, ellipses) are instanced quads whose fragment stage evaluates a signed distance. Text goes through a glyph atlas: each glyph is rasterized once into a coverage page, and every text run becomes instanced quads tinted by the text colour. Particles are packed words read as per-instance data. A backdrop blur paints the frame into an internal texture, blurs it horizontally and then vertically, and shows the result under a frosted shape.

Render targets let a group paint into an offscreen texture that a sprite or an SDF material can read later. Texture upload and readback are shared in one file, so the passes do not each carry their own copy.

## Key concepts

- **SDF pass.** Draws shapes as instanced quads and runs without compute or storage buffers, so it works on WebGL2. See [sdf.rs](sdf.rs.md).
- **Glyph atlas.** Caches glyph coverage in R8 pages. Shaping and bidi stay in the paint crate. See [glyph_atlas.rs](glyph_atlas.rs.md).
- **Particle pass.** Each particle is one packed 32-bit word, so a GPU buffer filled by a program's compute work draws as it lies. See [particles.rs](particles.rs.md).
- **Backdrop.** A blurred, tinted view of what lies behind a shape. See [backdrop.rs](backdrop.rs.md).
- **Render target.** An offscreen texture painted where the target stands in the command list. A reader before its writer sees the previous frame. See [render_target.rs](render_target.rs.md).
- **Texture transfer.** One upload and one readback of RGBA8 pixels shared by every pass. See [texture.rs](texture.rs.md).

## How the code is organised

| Path | What it holds |
|---|---|
| [sdf.rs](sdf.rs.md) | The SDF shape pass. |
| [glyph_atlas.rs](glyph_atlas.rs.md) | Plain text on the GPU. |
| [particles.rs](particles.rs.md) | The instanced particle pass. |
| [backdrop.rs](backdrop.rs.md) | Backdrop blur passes. |
| [render_target.rs](render_target.rs.md) | The offscreen render target store. |
| [texture.rs](texture.rs.md) | Pixel upload and readback. |
| [`renderer/`](renderer/index.md) | The painter that resolves commands and drives the passes, with its pipelines, vertices, clipping, sprites and tests. |

## Reading order

1. [texture.rs](texture.rs.md), the smallest shared piece.
2. [sdf.rs](sdf.rs.md), for a full pass.
3. [glyph_atlas.rs](glyph_atlas.rs.md), for text.
4. [render_target.rs](render_target.rs.md) and [backdrop.rs](backdrop.rs.md), for offscreen work.
5. [renderer/index.md](renderer/index.md), to see how the passes are driven.

## For contributors

**Share the transfer code.** Use [texture.rs](texture.rs.md) for pixel upload and readback rather than writing a new copy in a pass.

**Passes do not shape text.** Shaping, bidirectional text and joining live in the paint crate. The glyph atlas only places already shaped glyphs and caches their coverage.

**Keep WebGL2 working.** The SDF pass is written to run without compute or storage buffers. A change that needs them breaks the browser fallback.

**Tests.** The pass tests live in [renderer/](renderer/index.md) and read pixels back from a real GPU. Run `cargo test -p orbital-canvas-render` with a name filter.
