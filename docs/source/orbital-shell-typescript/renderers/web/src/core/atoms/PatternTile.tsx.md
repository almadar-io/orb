## What this file is for
Lines: 1-18
PatternTile draws one tile of a geometric pattern as SVG, such as an eight-point star, a Greek key or an arabesque net. Unlike most atoms it returns a g element, so it must be placed inside an svg. The geometry is data: the file imports a JSON file from the core package, pattern-tile-geometry, and does no drawing math of its own.

PatternVariant is a union of fourteen strings. PatternTileProps extends A11yProps with variant, size, color, strokeWidth and className.

## Drawing a tile
Lines: 20-55
PatternTile is a React.FC with defaults of star8, size 60, a CSS color variable and stroke width 0.5. It looks up the tile in the JSON by variant. TypeScript infers the JSON's shape, so indexing by the union works only if every variant is a key.

scale is the requested size divided by the JSON's unit. The stroke width is divided by the scale so lines keep their on-screen thickness after the group is scaled; a guard avoids dividing by zero. The inner g applies a scale transform, no fill and a stroke color.

The tile's elements are mapped to nodes. The in operator narrows a union: when an element has a d field it is drawn as a path, and otherwise as a circle with cx, cy and r. A circle is filled with the color when its filled flag is true. The opacity is read only when present.

```mermaid
flowchart LR
A[geometry JSON] --> B[tile elements]
B -->|has d| C[path]
B -->|else| D[circle]
```

## Helper export
Lines: 57-60
getTileDimensions is an exported function taking a variant and a size and returning an object with width and height. The width is the size, and the height scales by the tile's own height over the unit. Callers elsewhere use it to lay out tiles in a grid.
