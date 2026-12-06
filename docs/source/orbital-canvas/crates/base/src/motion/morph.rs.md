## What this file is for
Lines: 1-12
This module does path morphing for the canvas. An outline given as path segments is flattened into contours, and every contour is resampled to a fixed number of points by arc length. Once two outlines have the same number of contours, with the same number of points each, they can be blended point by point to animate one shape into another. The animate module calls into this file when an animation carries morph frames.

The imports bring in DrawCommand, MorphContour, PathSegment and Vec2 from the packet module, which defines them. The public constant MORPH_POINTS is 96, the points per resampled contour, and two private consts set the flattening resolution for cubic curves and arcs. A const of type usize is fixed at compile time and can size loops and allocations.

```mermaid
flowchart LR
A[PathSegment list] --> B[contours]
B --> C[resample]
C --> D[align_to]
D --> E[blend]
E --> F[segments]
```

## Flattening a path into contours
Lines: 13-83
The function contours takes a slice of PathSegment and returns a Vec of MorphContour. It keeps a growing list of points and a closure named finish. The closure takes the points list and the output list as explicit mutable arguments instead of capturing them, which avoids a borrow conflict with the loop that uses both. When a contour has more than one point it moves the points into a new MorphContour with std::mem::take, which swaps in an empty vector without cloning, otherwise it clears them.

The loop matches on the segment, dereferenced with a star so the pattern can copy the numeric fields. MoveTo finishes the current contour and starts another. LineTo adds a point. Arc samples points along the angle between start and end, treating a full turn as exactly TAU with the sign kept using copysign. CubicTo takes the last point as the start, falling back to the first control point, and samples twenty four points of the Bezier polynomial. Close finishes the contour as closed. After the loop one more finish flushes the rest and every contour is resampled to 96 points, with the iterator chain collected into a Vec.

## Resampling by arc length
Lines: 85-129
The function resample returns the contour as n evenly spaced points along its length. It clones the points, adds the first point at the end for a closed contour so the closing edge counts, and computes each edge length with windows(2) and hypot. A walk then moves through the edges: for each target distance it advances the edge index while the walked length plus the current edge is still short of the target, and interpolates between the two end points. Index expressions are clamped with min so a degenerate contour does not panic, and a zero total length gives all points at the start. This is an application of the iterator adaptors windows, map and sum together with plain index arithmetic.

## Aligning and blending
Lines: 131-185
The function align_to takes a reference slice and a mutable slice of contours, and rotates and optionally reverses each contour so it matches the reference best. It zips the two lists, skipping any pair with different point counts, builds a forward and a reversed copy, and defines a closure cost that sums squared distances for a candidate and a shift, borrowing the reference contour. A closed contour tries every starting shift, an open one only zero. The best triple of cost, reversed flag and shift is kept in a tuple, and the winning order is written back. Without this step blending two shapes whose points start at different places would fold the shape through its centre, which the tests demonstrate.

The function blend interpolates two lists of contours linearly at t, zipping contours and then points, and takes the closed flag from the first contour before the halfway point and from the second after it. Both functions use zip to pair up elements and stop at the shorter side.

```mermaid
sequenceDiagram
Animation->>align_to: reference and next
align_to->>Animation: best shifted contours
Animation->>blend: before after k
blend->>Animation: blended contours
```

## Turning contours back into paths
Lines: 187-230
The function segments turns contours back into path segments: a MoveTo for the first point, a LineTo for the rest through extend with a mapped iterator, and a Close for closed contours. The function with_outline takes a draw command by reference and returns a new one with the outline in place of its own segments. A plain Path keeps its fill and stroke, with the stroke cloned and the fill copied. GradientPath and PatternPath are cloned and then a combined or-pattern in an if let borrows their segments mutably to replace them, so one block handles two variants. Blurred recurses into its boxed inner command. Any other command is cloned unchanged.

## Tests and how the crate uses them
Lines: 232-385
The tests module checks that a closed square resamples to evenly spaced points on its edge, that a circle flattens onto its radius, that the halfway blend is the midpoint with the ends equal to the two outlines, that aligning removes the fold, that alignment also handles a contour drawn in the opposite direction, that each subpath becomes its own contour and that with_outline keeps paint and blur. Helper functions build squares starting at different corners.

The animate module calls contours and align_to are not shown there; what mod.rs does call is blend, segments and with_outline, in morph_at and resolved_at_scroll. Where the morph frames are built with contours and align_to is defined outside this file.
