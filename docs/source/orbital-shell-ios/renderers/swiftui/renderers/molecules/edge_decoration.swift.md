## What this file is for
Lines: 1-22
This file draws decorative patterns along the left or right edge of a screen on iOS, in three styles: arches, vines and a lattice. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. It has a Shape, a View and a renderer function.

EdgeDecorationShape is a struct that conforms to Shape. It holds a variant name and a flag for facing right, and two private constants for a design canvas of 200 by 600 units. Its path method creates a Path, picks one of three drawing methods by a switch on the variant, with the arch as the default, and returns the path scaled by a CGAffineTransform from the design size to the real rectangle, then offset to the rectangle's origin. So the drawing code works in a fixed coordinate system and the shape stretches to any size.

```mermaid
flowchart LR
A[variant] --> B[arch]
A --> C[vine]
A --> D[lattice]
B --> E[scaled Path]
C --> E
D --> E
```

## Arcs and arches
Lines: 24-77
point is a helper that builds a CGPoint. The arc method draws a circular arc from one point to another by approximating it with 24 short line segments. It takes the path as an inout parameter, which means the function changes the caller's path in place, the Swift way to pass by reference. It computes the chord length, the circle radius, the center from the chord midpoint and its normal, and tries both signs of the offset until the arc direction matches the requested sweep. The large flag chooses the longer way around. Trigonometry with atan2, cos and sin places the points.

arch draws three groups of five nested arches, using the facingRight flag to mirror them and the arc method for each half, followed by a base line for each group.

## Vines and lattice
Lines: 79-128
vine draws five segments of a swaying stem with cubic curves, and for each segment a leaf with two curves, a tendril with a quadratic curve and a small spiral at the leaf tip. A direction value of plus or minus one mirrors the drawing. lattice draws a grid of cells, each made of four quadratic curves that bulge a little, which makes a pattern of small petals.

## The view and the entry point
Lines: 131-163
EdgeDecorationMoleculeView reads the side prop, where both means left and right, the width as a percent and uses a GeometryReader to size the shapes from the parent. A ForEach draws one EdgeDecorationShape per side, stroked with a theme color resolved by AtomKit.cssColor, a line width that is never thinner than the hairline token, a low opacity and an alignment to the leading or trailing edge. The view does not take hits and is hidden from accessibility, because it is only decoration. EdgeDecorationRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
classDiagram
class EdgeDecorationMoleculeView
class EdgeDecorationShape
EdgeDecorationMoleculeView --> EdgeDecorationShape : one per side
```
