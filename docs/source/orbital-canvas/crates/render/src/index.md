# crates/render/src

This is the source of `orbital-canvas-render`, the GPU side of drawing, built on `wgpu`. It holds the one shared device, the frame painter that turns a `GameRenderPacket` into pixels, the 3D renderer, and the host that answers the language's `gpu` operators. It is the only canvas sub-crate that touches the GPU, apart from the facade's host.

## Where it sits

The folder is the `src/` of the `render` sub-crate of [orbital-canvas](../../../index.md). It reads packets and the 3D scene model from [canvas-base](../../base/src/index.md) and rasterizes text and vectors with [canvas-paint](../../paint/src/index.md). The facade's host embeds it. The map and patterns crates appear only as dev dependencies, for tests.

```mermaid
flowchart TD
  base[canvas-base]
  paint[canvas-paint]
  render[canvas-render]
  host[facade host]
  base --> render
  paint --> render
  render --> host
```

Arrows point from a crate to the crates that use it. Inside this folder, [frame](frame/index.md) paints packets, `scene3d/` paints 3D scenes and `gpu/` serves the gpu operators, all on the device in `device/`.

## What it does, in plain terms

A host gives the renderer a packet and a target texture. The frame painter resolves the commands into draws (quads, sprites, SDF shapes, glyph runs, particles, backdrops, render target sprites) and encodes them. A packet can hold a `Scene3D` command, which the 3D renderer draws with lighting, shadows, image-based lighting, transmission, glow and post-processing.

Separately, the `gpu` module answers the language's gpu operators. A program's GPU work and its scene share buffers and textures through handle ids, and the renderer checks that a handle is live and on the right device before binding it.

## Key concepts

- **Shared device.** One wgpu device and queue per process, shared by canvas painting and the gpu answerer. See [device.rs](device/device.rs.md).
- **SharedDeviceRenderer.** The frame painter that draws one packet into any target texture of a device the host owns. See [frame/renderer/mod.rs](frame/renderer/mod.rs.md).
- **Renderer3D.** The 3D renderer: vertex transforms, lighting and shadows in shaders, meshes uploaded once and cached by content. See [scene3d/render/mod.rs](scene3d/render/mod.rs.md).
- **GpuHost.** The answerer for the gpu operators: a handle table over the shared device. The kernel has already checked grants and budget, and this module checks every id and shape again. See [gpu/mod.rs](gpu/mod.rs.md).
- **Drawable handle.** A live buffer or texture, keyed by an id that is unique across the process. See [gpu/drawable.rs](gpu/drawable.rs.md).
- **Three.js parity.** The 3D passes copy how three.js r160 draws: [environment](scene3d/environment/mod.rs.md), [mipmaps](scene3d/mipmap.rs.md), [transmission](scene3d/transmission.rs.md), [post](scene3d/post.rs.md) (bloom and vignette) and [glow](scene3d/glow.rs.md).
- **No-adapter tests.** GPU tests return early on a machine without an adapter, so the suite passes quietly there.

## How the code is organised

[lib.rs](lib.rs.md) declares every module once, flat at the root, and re-exports `RendererError` and `Result` from [error.rs](error.rs.md).

| Folder | What it holds |
|---|---|
| `device/` | [device.rs](device/device.rs.md), the process-wide wgpu device. |
| [`frame/`](frame/index.md) | The frame painter: [SDF shapes](frame/sdf.rs.md), [glyph atlas](frame/glyph_atlas.rs.md), [particles](frame/particles.rs.md), [backdrop blur](frame/backdrop.rs.md), [render targets](frame/render_target.rs.md), [texture upload and readback](frame/texture.rs.md) and the [renderer](frame/renderer/index.md) that drives them. |
| `scene3d/` | The 3D renderer: [mod.rs](scene3d/mod.rs.md), [render/](scene3d/render/mod.rs.md), [environment/](scene3d/environment/mod.rs.md), [glow.rs](scene3d/glow.rs.md), [mipmap.rs](scene3d/mipmap.rs.md), [post.rs](scene3d/post.rs.md), [transmission.rs](scene3d/transmission.rs.md), plus [tests.rs](scene3d/tests.rs.md). |
| `gpu/` | The gpu operator host: [create.rs](gpu/create.rs.md), [submit.rs](gpu/submit.rs.md), [drawable.rs](gpu/drawable.rs.md), [names.rs](gpu/names.rs.md) (closed vocabularies of descriptors), [io.rs](gpu/io.rs.md), [signal.rs](gpu/signal.rs.md) and [tests.rs](gpu/tests.rs.md). |

## Reading order

1. [lib.rs](lib.rs.md), for the module map.
2. [device/device.rs](device/device.rs.md), for the shared device.
3. [frame/index.md](frame/index.md), then [frame/renderer/mod.rs](frame/renderer/mod.rs.md), to see a packet become draws.
4. [scene3d/render/mod.rs](scene3d/render/mod.rs.md), for the 3D renderer and the passes it drives.
5. [gpu/mod.rs](gpu/mod.rs.md), for the gpu operator host.

## For contributors

**GPU stays here.** The [crate index](../../../index.md) keeps `wgpu` in this crate and the facade's host. Mapping and CPU painting live in the other sub-crates.

**One device.** Painters and the gpu host share the single device in [device.rs](device/device.rs.md). Do not open a second one.

**Check what the kernel hands you.** The gpu host re-checks every id and shape and answers a typed `OsError`. Descriptor vocabularies are closed lists in [names.rs](gpu/names.rs.md), and anything outside a list is invalid.

**Run on WebGL2 too.** The SDF pass uses one uniform array and no storage buffers so that it runs on WebGL2.

**Tests.** Pixel tests render small packets and read pixels back, for example [frame/renderer/sdf_tests.rs](frame/renderer/sdf_tests.rs.md) and [scene3d/tests.rs](scene3d/tests.rs.md). Run `cargo test -p orbital-canvas-render` with a name filter.
