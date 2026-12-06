# crates/paint/src

This is the source of `orbital-canvas-paint`, the CPU side of drawing. It holds text with bundled fonts, text shaping and layout, vector and SVG rasters, and the loading of images, sprite atlases and glTF models. None of it needs a GPU.

## Where it sits

The folder is the `src/` of the `paint` sub-crate of [orbital-canvas](../../../index.md). It uses the packet types from [canvas-base](../../base/src/index.md). The map crate uses it for assets and text, and canvas-render uses it to rasterize vector marks and glyphs. [canvas-map](../../map/src/index.md) is one such user.

```mermaid
flowchart TD
  base[canvas-base]
  paint[canvas-paint]
  map[canvas-map]
  render[canvas-render]
  patterns[canvas-patterns]
  base --> paint
  paint --> map
  paint --> patterns
  paint --> render
```

Arrows point from a crate to the crates that use it, taken from the crates' Cargo dependencies.

## What it does, in plain terms

A scene names images, sprite sheets, models and text. This crate turns those names into bytes and pixels on the CPU.

1. **Load.** Asset bytes are fetched once per url into a process-wide cache. A sprite sheet or tilesheet is sliced to one sub-rectangle.
2. **Rasterize.** SVGs are drawn at an exact pixel size. Path, line and text draw commands are rasterized with anti-aliasing into one RGBA buffer, so the GPU renderer can composite vector marks as a single texture in the right draw order.
3. **Shape text.** Text is split into bidirectional runs, shaped into glyphs (joining, ligatures, marks) and drawn from the outlines of embedded fonts.
4. **Prepare 3D inputs.** GLB models are loaded and posed, and text labels become images a 3D scene can put on a quad.

## Key concepts

- **Asset cache.** A process-wide map from url to bytes. An entry is in flight, ready or failed, and callers ask every frame and skip the drawable until bytes arrive. See [asset.rs](load/asset.rs.md).
- **Atlas.** A texture atlas with named sub-rectangles, or a uniform tilesheet addressed by column and row. See [atlas.rs](load/atlas.rs.md).
- **Vector layer.** The CPU rasterizer for Path, Line and Text commands, built on tiny-skia. See [vector/mod.rs](raster/vector/mod.rs.md).
- **Shaping.** Turning text into placed glyphs with joining, ligatures and bidi ordering. See [shaping.rs](raster/vector/shaping.rs.md).
- **Bundled faces.** Fonts compiled into the binary, plus faces a host supplies for scripts nothing else covers. See [fonts.rs](raster/vector/fonts.rs.md).
- **System fonts.** An optional desktop source of installed fonts, behind the `system-fonts` feature. See [system_fonts.rs](text/system_fonts.rs.md).
- **Run bounds.** The area a command can paint, as empty, a box or anywhere, used to decide what the vector layer draws. See [bounds.rs](raster/vector/bounds.rs.md).

## How the code is organised

[lib.rs](lib.rs.md) declares every module flat at the crate root with `#[path]`, so public paths stay short, such as `orbital_canvas_paint::asset`.

| Folder | What it holds |
|---|---|
| `load/` | [asset.rs](load/asset.rs.md) (the url cache and its transports) and [atlas.rs](load/atlas.rs.md) (sprite sheet slicing). |
| `raster/` | [svg.rs](raster/svg.rs.md), and `vector/`: [mod.rs](raster/vector/mod.rs.md) (the rasterizer), [shaping.rs](raster/vector/shaping.rs.md), [glyphs.rs](raster/vector/glyphs.rs.md), [fonts.rs](raster/vector/fonts.rs.md), [skia_paint.rs](raster/vector/skia_paint.rs.md), [bounds.rs](raster/vector/bounds.rs.md) and [tests.rs](raster/vector/tests.rs.md). |
| `scene3d/` | What a 3D scene loads on the CPU: [mod.rs](scene3d/mod.rs.md), [label.rs](scene3d/label.rs.md) (text to image) and `gltf/` ([mod.rs](scene3d/gltf/mod.rs.md), [tests.rs](scene3d/gltf/tests.rs.md)). |
| `text/` | [system_fonts.rs](text/system_fonts.rs.md), compiled only with the `system-fonts` feature. |

## Reading order

1. [lib.rs](lib.rs.md), for the module map and the feature gate.
2. [load/asset.rs](load/asset.rs.md), to see how bytes arrive without blocking a frame.
3. [raster/vector/mod.rs](raster/vector/mod.rs.md), for the rasterizer and its draw order promise.
4. [raster/vector/shaping.rs](raster/vector/shaping.rs.md) and [glyphs.rs](raster/vector/glyphs.rs.md), for text.
5. [raster/svg.rs](raster/svg.rs.md), for SVG sizing and buckets.
6. [scene3d/gltf/mod.rs](scene3d/gltf/mod.rs.md), for model loading.

## For contributors

**No GPU.** Everything here runs on the CPU. GPU upload and compositing belong to canvas-render, as the [crate index](../../../index.md) says.

**Features are opt in.** `http` enables fetching HTTP(S) assets on native hosts, and `system-fonts` lets desktop hosts fill missing scripts from installed fonts. Both are off by default.

**Typed errors for the unsupported.** The glTF loader says that anything three.js would draw and it does not is a typed error naming it, never a silent drop.

**Match the web.** The atlas slicer is a port of the web helper `atlasSlice`, and the glTF code mirrors how three.js draws models. Keep outputs the same across hosts.

**Tests.** The vector layer and glTF loader have their own test files ([vector/tests.rs](raster/vector/tests.rs.md), [gltf/tests.rs](scene3d/gltf/tests.rs.md)). Run `cargo test -p orbital-canvas-paint` with a name filter.
