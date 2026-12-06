## What this file is for
Lines: 1-5
This file renders the pattern-tile pattern, a decorative geometric tile drawn with strokes, in the style of Islamic and other ornament. It is in the atoms tier of the iOS SwiftUI renderers. It has a Shape, PatternTileShape, and a view, PatternTileAtomView.

## The shape
Lines: 6-68
PatternTileShape conforms to the Shape protocol and stores a variant string. Its path(in:) method builds a Path from the rectangle. The side is the smaller dimension, the center is the midpoint and the radius is half the side. A switch on the variant calls helper methods: star6, star10 and star12 call star with a point count, the two rosette names call rosette with eight petals, seigaiha adds four concentric half circles along the bottom edge, greek-key calls meander, arch builds a straight sided arch with a half circle top, and any other name draws the default eight point star.

The helpers take the path as an inout parameter. Inout passes a reference that the function can change and that is copied back when it returns, so the helper can add to the caller's path. The star function computes vertices on a circle and joins each one to another vertex a fixed number of steps away, with the modulo operator wrapping around, then adds the outer circle. The rosette function adds circles placed around the center. The meander function draws a fixed zig zag with line segments on a grid of one sixth of the width.

```mermaid
flowchart LR
A[variant] --> B[star]
A --> C[rosette]
A --> D[meander]
A --> E[seigaiha and arch]
```

## The view and the renderer
Lines: 70-91
PatternTileAtomView reads the size prop, default 60, and strokes the shape with a color from AtomKit.cssColor, which accepts theme tokens and CSS colors, a stroke width of 0.5 by default and round caps and joins. It is fixed to a square frame and hidden from accessibility, since it is decoration.

PatternTileRenderer wraps the view in AnyView and CorePatternRegistry registers it under pattern-tile. Because it is a Shape and not a bitmap, it stays sharp at any size.

```mermaid
classDiagram
Shape <|-- PatternTileShape
PatternTileShape --> PatternTileAtomView : drawn by
```
