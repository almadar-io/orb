## What this file is for
Lines: 1-40
This file renders the geometric-pattern pattern for the Dioxus renderer: a decorative SVG tiling of geometric shapes, used as a background or as frame strips. The header comment says it mirrors the web SVG pattern over the tile geometry that is installed with the packages. GeometricPatternRenderer is a unit struct with an associated constant NAME.

Tile is a struct with a lifetime parameter, written Tile of a, because it borrows its variant and color strings from the caller. The lifetime says a Tile cannot outlive those strings, so it never copies them. pattern_defs builds an SVG defs element holding a pattern, sized by pattern_tile_dimensions and filled by pattern_tile_group. Both helpers live in the renderer module. A let-else returns an empty element when the variant is unknown.

## The layer function
Lines: 42-126
layer picks the masked or plain layer by matching the mode. For left and right it builds a linear gradient and a mask, so the pattern fades out toward one side. The dual mode fades toward the middle with a four-stop gradient. The around mode uses a radial gradient that is clear in the center and solid at the edges. Any other mode draws the plain tiling.

Each arm builds ids by adding suffixes to the pattern id, builds url references with format!, and returns an svg in rsx. The ids make several overlays on one page not collide.

```mermaid
flowchart LR
A[mode] --> B[left or right]
A --> C[dual]
A --> D[around]
A --> E[plain]
```

## Frame strips
Lines: 128-138
frame_strip draws one horizontal strip with the tiling, with a fixed height. The frame mode puts one strip above the children and one below them.

## The render method and use
Lines: 140-185
render reads the variant, mode, opacity, color, scale and stroke width, and makes a Tile. The pattern id is built by hashing the tile settings: a DefaultHasher takes a tuple of the variant, the size bits, the color and the stroke bits. Floats do not implement Hash, so the code hashes their bits with to_bits. The result is printed in hexadecimal.

In frame mode the output is a relative div with a top strip, the child patterns and a bottom strip. Otherwise it returns the layer, positioned over its parent with pointer events off.

The registry module registers this renderer under geometric-pattern, and pages use it to add background texture.

```mermaid
sequenceDiagram
participant R as Registry
participant G as GeometricPatternRenderer
participant L as layer
R->>G: render props
G->>L: mode, id and tile
L-->>G: svg Element
```
