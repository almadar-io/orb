# crates/base/src

This is the source of `orbital-canvas-base`, the bottom layer of the canvas engine. It holds what a canvas draws, written as plain data and pure maths: the draw-command packet, motion and springs, projection, the 3D scene model and camera, colours, shader checks and mapper diagnostics. It has no GPU and no fonts, so any host can use it, and tests can run without a device.

## Where it sits

The folder is the `src/` of the `base` sub-crate under [orbital-canvas](../../../index.md). It depends only on `orbital-core-base`. The other four sub-crates build on it: `canvas-paint`, `canvas-map` and `canvas-render` import its types, and `canvas-patterns` uses it together with the map and paint crates.

```mermaid
flowchart TD
  core[orbital-core-base]
  base[canvas-base]
  paint[canvas-paint]
  map[canvas-map]
  patterns[canvas-patterns]
  render[canvas-render]
  core --> base
  base --> paint
  base --> map
  base --> patterns
  base --> render
```

Arrows point from a crate to the crates that use it, as in the [crate index](../../../index.md).

## What it does, in plain terms

A scene is described in render-ui terms, and mappers (in other sub-crates) turn it into a `GameRenderPacket`: a list of plain draw commands. This folder defines that packet and everything a mapper or a painter needs to reason about it without touching a GPU.

It also holds the maths shared by every host. A projector turns grid positions into pixels. Spring and keyframe code moves values over time. A 3D model describes meshes, lights and a camera, and CPU code builds shape meshes, bends skinned meshes and flattens 2D drawables into triangles. Small support modules check contrast and shader text and log things a mapper could not paint.

Because the code is data and maths only, the native hosts and the web host get the same numbers.

## Key concepts

- **GameRenderPacket.** One frame as a typed display list: size, background, camera, an ordered list of `DrawCommand` values, animations, the canvas clock, the pointer and the scroll offset. Defined in [packet.rs](scene/packet.rs.md).
- **Projector.** Turns logical scene coordinates into pixels for one of four projections: isometric, hex, flat or free. It is an exact port of the web projector. See [projector.rs](geometry/projector.rs.md).
- **Xf.** The small scene-to-viewport transform (a scale and an offset) that mappers use to fit a scene to the host viewport. See [transform.rs](geometry/transform.rs.md).
- **Render target.** An offscreen surface that some commands paint into and others read as a texture. [targets.rs](scene/targets.rs.md) answers which commands read a target and whether targets form a cycle.
- **Scene3D.** The retained 3D scene: camera, lights, meshes with their own world transforms, an optional grid and environment. See [model.rs](scene3d/model.rs.md).
- **Spring and animation.** Drawables with an id and a spring move toward new values ([spring.rs](motion/spring.rs.md)), and packet animations play with the CSS keyframe model ([animate](motion/animate/mod.rs.md)).
- **SceneDoc.** A scene held so that unchanged drawables are shared between sends, so later stages touch only the new ones. See [scene_doc.rs](scene/scene_doc.rs.md).

## How the code is organised

Directories here are only for organisation. Every module is declared at the crate root with a `#[path]` attribute, so public paths stay flat (`crate::packet`, `crate::animate`). [lib.rs](lib.rs.md) is the single map of where each module lives. It also sets `PORTABLE_MAX_TEXTURE_SIDE` to 2048, the largest texture side every host can allocate.

| Folder | What it holds |
|---|---|
| `scene/` | What one frame draws. [packet.rs](scene/packet.rs.md) is the display list. [path_data.rs](scene/path_data.rs.md) reads SVG path strings. [fx_projection.rs](scene/fx_projection.rs.md) turns an effects layer into drawables. [targets.rs](scene/targets.rs.md) and [scene_doc.rs](scene/scene_doc.rs.md) cover render targets and the shared scene form. |
| `motion/` | Movement over time. [animate/mod.rs](motion/animate/mod.rs.md) plays animations, [morph.rs](motion/morph.rs.md) blends one outline into another, [spring.rs](motion/spring.rs.md) gives drawables spring motion. |
| `geometry/` | [projector.rs](geometry/projector.rs.md), [transform.rs](geometry/transform.rs.md) and [skinning_2d.rs](geometry/skinning_2d.rs.md), the maths for 2D puppet rigs. |
| `scene3d/` | The 3D scene as data: [model.rs](scene3d/model.rs.md), [camera.rs](scene3d/camera.rs.md), [geometry.rs](scene3d/geometry.rs.md) (shape meshes), [skin.rs](scene3d/skin.rs.md), [tessellate.rs](scene3d/tessellate.rs.md), [animation.rs](scene3d/animation.rs.md) and [view.rs](scene3d/view.rs.md) (orbit controls, picking, edit gestures). Declared from [mod.rs](scene3d/mod.rs.md). |
| `shaders/` | [WGSL text](shaders/mod.rs.md) assembled from parts: the SDF material prelude and the lit 3D pass. |
| `support/` | [contrast.rs](support/contrast.rs.md) (WCAG 2.2), [diagnostics.rs](support/diagnostics.rs.md), [exact_ints.rs](support/exact_ints.rs.md), [faces.rs](support/faces.rs.md) (font families named by a theme) and [shader_check.rs](support/shader_check.rs.md). |

## Reading order

1. [lib.rs](lib.rs.md), for the module map and the texture limit.
2. [scene/packet.rs](scene/packet.rs.md), to learn the display list every other file touches.
3. [geometry/projector.rs](geometry/projector.rs.md), to see grid cells become pixels.
4. [motion/animate/mod.rs](motion/animate/mod.rs.md), to see how a packet's animations are played.
5. [scene3d/mod.rs](scene3d/mod.rs.md), then [model.rs](scene3d/model.rs.md), for the 3D scene.
6. [shaders/mod.rs](shaders/mod.rs.md) and [support/shader_check.rs](support/shader_check.rs.md), to see how a program's WGSL is checked.

## For contributors

**Keep it pure.** No GPU, no fonts and no host calls belong here. The [crate index](../../../index.md) keeps `wgpu` in canvas-render and the facade's host only, so anything that needs a device goes there.

**Match the web.** The projector, the 3D shape builders, skinning and orbit controls are ports of web code (the projector from the web UI package, the shapes from three.js r160). A change must keep the same numbers on every host.

**Add a draw command here first.** A new kind of draw needs a `DrawCommand` variant in the packet before a mapper can emit it or the renderer can paint it. The crate index notes the renderer should not need to change unless the packet gains a new command.

**Tests.** Test modules sit beside the code, for example [animate/tests.rs](motion/animate/tests.rs.md) and [drawable_track_tests.rs](motion/animate/drawable_track_tests.rs.md). Run `cargo test -p orbital-canvas-base` with a name filter.
