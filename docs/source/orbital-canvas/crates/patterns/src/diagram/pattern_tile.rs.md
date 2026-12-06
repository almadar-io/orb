## What this file is for
Lines: 1-12
This module draws the pattern-tile pattern and the geometric-pattern-scene: repeating Islamic-style geometric tiles. It builds SVG text, turns it into a data URL and hands it to the atlas image mapper, so the Rust renderer draws it as an image. The imports show it depends on atlas_sprites, the Pen and frame helpers from draw, the props helpers from the parent, a theme function, the shared language data and serde.

## Geometry data types
Lines: 14-71
Geometry, Variant and Element mirror the tile geometry JSON. They derive Deserialize with deny_unknown_fields, which makes serde fail on any key it does not know, so a changed contract cannot slip by silently. Element is an enum tagged by the kind field with lowercase renaming: Path carries a path string and optional opacity, Circle carries centre, radius, a filled flag and optional opacity. Serde uses attributes to map JSON onto an enum, and default fills missing fields.

GEOMETRY is a static OnceLock, a cell that can be set once and read from any thread. The geometry function returns the cached reference or loads installed language data, parses the pattern registry, points at the pattern-tile geometry by JSON pointer and deserializes it. Each failure becomes a NothingToDraw error through map_err. Nothing is baked in; the geometry comes from the installed contract. The returned type is a reference with the static lifetime.

```mermaid
classDiagram
Geometry --> Variant : variants
Variant --> Element : elements
Element <|-- Path
Element <|-- Circle
```

## Building SVG text
Lines: 73-156
xml_escape replaces the five XML special characters. svg_data_url walks the bytes of the SVG and keeps alphanumerics and a few safe punctuation bytes, percent-encoding everything else with write! into a String. The expect is justified because writing into a String cannot fail; the write! macro needs the fmt Write trait in scope.

tile_group builds one group element: it converts the RGBA float colour to a hex string by clamping and rounding to u8, scales the stroke by unit over size, and loops over the elements with a match, emitting path or circle markup. svg_markup wraps a tile group in an svg root whose height follows the variant height ratio.

## The map function
Lines: 158-189
map reads the variant name, defaulting to star8, and looks it up in the geometry, turning a missing key into an error with ok_or_else. It validates that size is finite and positive, reads the stroke width, picks a theme, computes the frame transform, builds a Pen and resolves the colour from the primary role. It then makes the SVG, wraps its data URL into an atlas-image JSON value with the json! macro and returns the result of atlas_sprites::image. This delegation keeps painting in one place.

```mermaid
flowchart LR
A[map] --> B[geometry]
A --> C[svg_markup]
C --> D[tile_group]
A --> E[svg_data_url]
A --> F[atlas image]
```

## Geometric background scene
Lines: 191-275
geometric_svg builds a full-viewport SVG that repeats the tile with an SVG pattern element and an optional mask. A match on the mode string picks a gradient: left, right, dual or around fade the pattern out, and the default draws it plainly. The format! string assembles defs, the pattern and a rect filled by it.

map_geometric is the entry for geometric-pattern-scene. It follows the same steps as map but takes the size from a scale prop, uses the viewport as the size, clamps opacity to the unit range with a default of 0.06 and passes the mode. Many positional float arguments are why the parent module allows too many arguments.

## Tests and crate use
Lines: 277-361
Two tests build variants by hand. One checks that path and circle order, stroke size and colour survive into the SVG and that the data URL decodes to the expected image size. The other rasterizes each mode and compares alpha at chosen pixels to prove the masks fade in the right direction. The diagram module dispatch calls map for pattern-tile and map_geometric for the scene-only geometric pattern.
