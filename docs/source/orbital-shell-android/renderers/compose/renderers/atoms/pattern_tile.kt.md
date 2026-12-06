## What this file is for
Lines: 1-19
pattern_tile.kt defines PatternTileRenderer, the Compose function for the pattern-tile pattern, a small geometric tile of the kind used in Islamic style ornaments: a star polygon in a circle, or concentric rings. It draws with Compose's Canvas rather than composing other renderers. It is in generated.patterns.core under atoms, with the standard imports and the shared renderer signature.

## Reading the design
Lines: 20-30
The function reads the palette, the variant (default star8), the size in dp (default 60), the stroke width (default 0.5) and uses the primary color. points comes from a when on the variant: star6 gives 6, star10 gives 10, star12 gives 12 and anything else 8. Note that int(size) returns an Int, and the code converts it with the dp extension property.

## Drawing the shape
Lines: 31-54
Canvas is called with a size modifier and an aria-label description. Inside its DrawScope lambda, radius is ninety percent of half the smaller side, with the center at the middle. The stroke width is multiplied by density, a property of the DrawScope, so the line stays the same physical thickness on any screen.

For variants starting with rosette, a for loop over 1..3 draws three concentric circles with radius scaled by ring over three. Otherwise it draws a star polygon. skip is the step size between vertices: for an even number of points it is half minus one and otherwise half. The loop runs from 0 to points inclusive, and each angle is a full turn times index times skip modulo points over points, minus a quarter turn so the first point is at the top. Stepping around by skip draws a star polygon such as the star with eight points. The path is closed and drawn with the stroke style, then an outer circle is drawn.

```mermaid
flowchart LR
A[variant] --> B[points]
B --> C[skip step]
C --> D[Star path]
A --> E[Rosette rings]
```

The registry maps pattern-tile here. The file uses only helpers from RenderersCommon.kt and AtomKit.kt for props and the label.
