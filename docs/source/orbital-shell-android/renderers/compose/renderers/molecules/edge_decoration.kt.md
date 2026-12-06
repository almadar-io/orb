## What this file is for
Lines: 1-50

This file draws a decorative pattern on the left or right edge of a page on Android. There are three variants: arches, a vine and a lattice. Each is built as a list of SVG path strings in a fixed 200 by 600 box, parsed and drawn on a Canvas. It is a molecule renderer in the Compose shell.

Two private constants give the view size. edgeNum formats a float with two decimals and the ROOT locale, so path text does not change with the device language. edgeArch builds the arch paths. It stacks three arches down the height, and for each draws five nested rings, shrinking by a factor, using arc commands whose radius comes from the Pythagorean formula with Math.sqrt. A final line closes each arch's base. The facing argument decides the edge and the sweep direction of the arcs, so a right-facing set is a mirror of the left one.

```mermaid
flowchart LR
A[edgeArch] --> D[path strings]
B[edgeVine] --> D
C[edgeLattice] --> D
D --> E[PathParser]
```

## Vine and lattice
Lines: 51-101

edgeVine splits the height into five segments. For each, it adds a cubic curve for the stem with a sway that alternates sign, two curves that form a leaf, a quadratic curve for a tendril and a tiny arc for a spiral. The direction variable is minus one or one by facing, so leaves point away from the edge.

edgeLattice builds a grid of five columns of square cells and as many rows as fit, using Math.ceil. Each cell gets four quadratic curves, two vertical and two horizontal, with a bulge of 30 percent of the cell width, which together draw a rounded diamond. All three functions are private and return plain lists of strings, so they have no Compose dependency.

## The renderer
Lines: 103-148

EdgeDecorationRenderer reads the variant, the side, a stroke width, the width as a share of the screen, and a color name. A when maps the name to a palette color, and any other string goes to parseCssColor with the primary color as the fallback. The sides list holds left and right for both, or the single named side.

AlmadarBoxWithConstraints gives the width. For each side, the paths are built inside remember keyed on the variant and facing, so they are parsed only when needed: a when picks the function and each string goes through PathParser and toPath. A Canvas aligned to the matching edge fills the height, takes the chosen share of the width and has a low opacity of 0.15 by default. Inside the draw scope, withTransform scales the 200 by 600 space to the canvas size, then each path is stroked with the ink color.

```mermaid
sequenceDiagram
Renderer->>remember: variant and facing
remember->>PathParser: path strings
PathParser->>Canvas: Path list
Canvas->>Canvas: scale and stroke
```

The pattern registry, defined elsewhere, maps the pattern name to this function. It sends no events.
