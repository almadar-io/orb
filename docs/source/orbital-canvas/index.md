# orbital-canvas

orbital-canvas is Orbital's drawing engine. When a program renders a canvas, such as a game board, a 3D scene, a diagram or a physics simulation, this crate turns the scene into pixels. It is one GPU renderer, built on `wgpu`, that runs the same way on a desktop window, an Android or iOS phone, and a browser tab.

## Where it sits

Canvas depends only on the base layer of orbital-core, for values and render-ui types. The hosts and shells that paint canvases depend on it.

```mermaid
flowchart TD
  base[orbital-core-base]
  canvas[orbital-canvas]
  wasm[orbital-wasm]
  ffi[orbital-ffi]
  rust[orbital-shell-rust]
  mobile[orbital-shell-android · ios]
  base --> canvas
  canvas --> wasm
  canvas --> ffi
  canvas --> rust
  canvas --> mobile
```

Arrows point from a crate to the crates that use it. `orbital-ffi` re-exports the canvas C ABI so the Android and iOS shells can link it. `orbital-wasm` carries it into the browser. The Rust shell's Dioxus renderer draws with it directly.

## What it does, in plain terms

A program never draws pixels itself. It describes a scene in render-ui terms ("a grid of tiles", "a sorting algorithm on these values", "a cube with this camera"). Canvas does the rest in two steps:

1. **Map.** A mapper reads the render-ui node and produces a `GameRenderPacket`: a display list of plain draw commands (quads, sprites, text runs, vector paths, particles). This step is pure data and maths, with no GPU.
2. **Paint.** The renderer takes the packet and issues GPU draw calls on a shared device.

Splitting the work this way means the same packet can be tested without a GPU, and every host gets identical output.

## Key concepts

- **GameRenderPacket.** The display list that sits between mapping and painting.
- **Mapper.** A function from one render-ui pattern to a packet. There is a mapper for every canvas pattern: the 2D canvas, the 3D canvas, diagrams, and the learning canvases (algorithms, graphs, maths, physics, chemistry, biology).
- **Dispatcher.** Picks the mapper for a render-ui pattern.
- **Canvas and SceneHost.** What a host embeds. A `Canvas` owns the GPU device and surface; a `SceneHost` holds the mapped scene with its input, scroll, clock and the events it sends back to the program.
- **C ABI.** `extern "C"` functions over an opaque `Canvas` pointer, for the mobile shells.
- **GPU operators.** The renderer also answers the language's `gpu` operators, so a program's GPU work and its scene share buffers.

## How the code is organised

The crate is a facade over five sub-crates. Each sub-crate has a clear job and a clear rule about whether it touches the GPU.

```mermaid
flowchart LR
  b[canvas-base<br/>packet · motion · 3D model]
  m[canvas-map<br/>2D/3D canvas mappers]
  p[canvas-paint<br/>text · vector · images · glTF]
  pt[canvas-patterns<br/>learning · diagrams · dispatcher]
  r[canvas-render<br/>wgpu painter]
  f[orbital-canvas<br/>facade · host · C ABI]
  b --> p
  b --> m
  p --> m
  b --> pt
  m --> pt
  p --> pt
  b --> r
  p --> r
  m --> f
  pt --> f
  r --> f
```

| Crate | Root lesson | What it holds | GPU? |
|---|---|---|---|
| canvas-base | [`crates/base/src/lib.rs`](crates/base/src/lib.rs.md) | The packet, motion and springs, projection, the 3D scene model and camera, colours, shader checks, geometry. | No |
| canvas-map | [`crates/map/src/lib.rs`](crates/map/src/lib.rs.md) | Mappers for the 2D canvas (drawables, layers, emitters, text reveals) and the 3D canvas. | No |
| canvas-paint | [`crates/paint/src/lib.rs`](crates/paint/src/lib.rs.md) | CPU drawing: bundled fonts, shaping and layout, vector and SVG rasters, images, sprite atlases, glTF loading. | No |
| canvas-patterns | [`crates/patterns/src/lib.rs`](crates/patterns/src/lib.rs.md) | Mappers for the subject families (learning canvases, diagrams such as state machines and mermaid) and the dispatcher. | No |
| canvas-render | [`crates/render/src/lib.rs`](crates/render/src/lib.rs.md) | The shared device, the frame painter (quads, sprites, SDF shapes, glyph runs, render targets, particles), the 3D renderer, the gpu operator host. | Yes |

The top-level `src/` is the facade and the host-facing surface:

| Path | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root and re-exports. |
| [`src/host/`](src/host/mod.rs.md) | `Canvas` and `SceneHost`, the objects a host embeds. |
| [`src/c_api/`](src/c_api/mod.rs.md) | The C ABI for the Android and iOS shells. |
| [`src/web2d.rs`](src/web2d.rs.md), [`src/web3d.rs`](src/web3d.rs.md) | Browser canvases (wasm32 only), with a WebGL2 fallback when WebGPU is missing. |
| [`src/platform/`](src/platform/mod.rs.md) | Android and iOS surface glue. |
| [`src/scene3d/`](src/scene3d/mod.rs.md), [`src/mappers/`](src/mappers/mod.rs.md) | One path that gathers the 3D pieces and the mappers from the sub-crates. |

The largest sub-crates are canvas-patterns (~25k lines) and canvas-map (~19k lines), because every canvas pattern has its own mapper.

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`crates/base/src/`](crates/base/src/index.md)
- [`crates/map/src/`](crates/map/src/index.md)
- [`crates/map/src/canvas2d/`](crates/map/src/canvas2d/index.md)
- [`crates/paint/src/`](crates/paint/src/index.md)
- [`crates/patterns/src/`](crates/patterns/src/index.md)
- [`crates/patterns/src/diagram/`](crates/patterns/src/diagram/index.md)
- [`crates/patterns/src/learning/`](crates/patterns/src/learning/index.md)
- [`crates/render/src/`](crates/render/src/index.md)
- [`crates/render/src/frame/`](crates/render/src/frame/index.md)
- [`crates/render/src/frame/renderer/`](crates/render/src/frame/renderer/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md), for the big picture.
2. [`crates/base/src/lib.rs`](crates/base/src/lib.rs.md), then its packet module, to learn the display list.
3. [`crates/map/src/lib.rs`](crates/map/src/lib.rs.md) and one 2D mapper under `canvas2d/`, to see a scene become a packet.
4. [`crates/patterns/src/lib.rs`](crates/patterns/src/lib.rs.md), then the dispatcher, to see how a pattern finds its mapper.
5. [`crates/render/src/lib.rs`](crates/render/src/lib.rs.md) and its `frame/` folder, to see the packet become draw calls.
6. [`src/host/mod.rs`](src/host/mod.rs.md), to see how a host embeds all of it, then [`src/c_api/mod.rs`](src/c_api/mod.rs.md) or [`src/web2d.rs`](src/web2d.rs.md) for a concrete host.

## For contributors

**Keep the GPU line.** Only canvas-render and the facade's host may touch `wgpu`. Mapping and CPU painting stay pure so they can run in tests and on any host.

**Canvas draws, it does not decide.** A mapper turns a declared scene into draw commands. It never invents data, orders rows or changes what the program shows. If a scene needs a value the program did not declare, the fix is in the program or the pattern, not here.

**Add a pattern in two places.** A new canvas pattern needs a mapper (in canvas-map or canvas-patterns, depending on whether it is a subject family) and a dispatcher entry. The renderer should not need to change unless the packet gains a new draw command.

**Features.** Both Cargo features are off by default: `http` fetches HTTP(S) assets on native hosts (orbital-ffi turns it on), and `system-fonts` lets desktop hosts fill missing scripts from installed fonts.

**Tests.** Run `cargo test -p` on the sub-crate you changed, filtered to the affected tests. Mapper tests compare packets, so they need no GPU.
