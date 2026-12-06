## What this file is for
Lines: 1-23
This file renders a decorative tiled geometric pattern, used as a background or as a frame around content. It is in the molecules tier of the Android shell. It has a private composable, GeometricField, and a public one, GeometricPatternRenderer. GEOMETRIC_TILE_SIZE is a private const val, a compile-time constant of 60.

```mermaid
flowchart LR
A[GeometricPatternRenderer] --> B[GeometricField]
B --> C[PatternTileRenderer]
```

## Drawing the tiled field
Lines: 24-57
GeometricField takes a variant, tile size, stroke, opacity, a fade mode and a modifier. The ink color is the theme foreground, and clear is the same color with zero alpha. AlmadarBoxWithConstraints exposes the available size, from which the number of columns and rows is computed with Math.ceil on the width divided by the tile edge. Dp division yields a plain float, and coerceAtLeast keeps at least one tile. If the height is unbounded, one row is drawn.

The modifier chain clips to bounds, applies group opacity with an offscreen compositing strategy, and uses drawWithContent to draw the content and then a mask. A when picks a gradient brush for fade left, right, dual or around, and null otherwise. Drawing the mask rectangle with BlendMode.DstIn keeps only the destination pixels where the mask has alpha, which fades the pattern out. The offscreen layer is needed so that blend mode works only on the pattern.

Nested repeat calls emit a Column of Rows, each cell a PatternTileRenderer defined elsewhere.

## The public renderer
Lines: 58-81
GeometricPatternRenderer reads variant, mode, opacity, scale and stroke width with defaults through props.string and props.float helpers. The tile size is the constant multiplied by scale. In frame mode it draws a strip of two thirds of a tile above and below the children, drawn through RenderChild. In any other mode the field fills its parent, with the mode string used as the fade, except background which means no fade.

```mermaid
flowchart LR
A[mode] --> B[frame]
A --> C[background]
A --> D[fade]
```

The renderer registry of the shell maps the geometric pattern name to this function.
