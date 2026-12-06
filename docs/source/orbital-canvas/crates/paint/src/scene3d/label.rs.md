## What this file is for
Lines: 1-35

This file turns a string of text into an image a 3D scene can put on a quad. It lives in the scene3d module of the paint crate. The text is shaped and rasterized by the 2D painter's vector text code, reached through crate::vector, and the resulting PNG is stored in the asset cache under a content key. A material map can then draw it like any other image.

DENSITY is a private const f32 set from the projector's TILE_WIDTH in the base crate, so a label has as many raster pixels per world unit as the 2D painter has pixels per cell. A const is evaluated at compile time and has no address of its own.

Label is the result: the asset key, the quad width and height, the shaped text width, and the face's ascent and descent, all in world units. LabelStyle is the input: font size em, bold, a TextFamily, a color, a halo width and a halo color. Both derive Debug, Clone and PartialEq, so values can be printed, duplicated and compared. Both structs have only public fields, which makes them plain data carriers.

```mermaid
classDiagram
LabelStyle --> Label : label builds
Label --> Asset : key in cache
```

## The label registry
Lines: 36-39

registered returns a reference to a process-wide set of keys that have already been rasterized. It uses a static OnceLock holding a Mutex around a HashSet of Strings. OnceLock runs its initializer once, on first use, even across threads, and get_or_init with Default::default builds an empty set. The Mutex gives safe shared mutation, and the return type has a static lifetime because the static lives for the whole program.

## The label function
Lines: 41-82

label takes the text and a style reference and returns Result of Label or String. This is error handling with a plain string error. The first checks reject a font size that is not finite and positive, and a halo that is not finite and non-negative, with a message that names the bad value.

Metrics come from crate::vector::text_font_metrics, which returns an Option. The ok_or call turns None into an Err, and the question mark operator returns that Err early from the function. The shaped width comes from vector::shape. A pad covers the halo stroke plus one pixel of antialiasing fringe. The vertical extent comes from text_run_extent so that the quad grows evenly around the Latin face's middle to hold the tallest glyph the text uses, which matters for scripts like Arabic.

Density is the smaller of DENSITY and the portable maximum texture side divided by the larger quad side, so a huge label scales down instead of passing the WebGL2 limit. Pixel sizes are rounded up and clamped to at least one.

The key is built by feeding the text, the numeric style fields as raw bits, the bold flag and the family into a DefaultHasher. Hashing f32 through to_bits works because floats do not implement Hash themselves. The key reads scene3d-label followed by sixteen hex digits. The registry lock is taken, with a poisoned lock turned into an error, and insert returns true only when the key is new, which is the fresh flag.

```mermaid
flowchart LR
A[Check style] --> B[Measure text]
B --> C[Pick density]
C --> D[Hash key]
D --> E[Registry insert]
```

## Rasterizing and caching
Lines: 83-131

Only a fresh key does work. A DrawCommand::Text value is built from a base crate enum, with the text centered in the pixel box, size scaled by density, weight 700 or 400, and a halo made by then_some on a bool, which yields an Option. The command goes to crate::vector::rasterize, which returns RGBA bytes or None.

The bytes are chained through ok_or_else and and_then into an image::RgbaImage, then written as PNG into a Vec through a Cursor. Each step maps its failure to a String. This is the Result combinator style: errors pass along untouched until the match.

On success register_asset in crate::asset stores the bytes behind an Arc with the image/png mime type. On failure the key is removed from the registry so a later call can try again, and the error is returned. A label that already exists skips straight to building the returned Label, with width and height recovered from pixels and density.

```mermaid
sequenceDiagram
participant L as label
participant V as vector
participant A as asset
L->>V: rasterize command
V->>L: RGBA bytes
L->>A: register_asset
```

## The tests and how the crate uses them
Lines: 133-183

The test module is compiled only under cfg(test) and imports everything with use super::star. A helper builds a white Sans style, and inked_pixels fetches the stored PNG with asset_bytes, decodes it and counts pixels whose alpha is above zero.

One test checks that an Arabic yeh draws more ink than an alef maksura, since the dots under the yeh hang lower than the Latin descent the box was once cut to. A control test checks that a Latin label keeps the expected Latin box height within one pixel.

The rest of the crate calls label to get a key it can name as a material map, and the scene code then draws the quad. How the scene consumes it is defined elsewhere.
