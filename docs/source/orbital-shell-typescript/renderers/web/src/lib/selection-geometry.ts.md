## What this file is for
Lines: 1-15
This file computes where the design-selection overlay draws its handles. Its header says everything is derived from the selected container's box and its direct children's boxes, in the card's content coordinates. It imports a spacing token helper and several design types from the design-classes module. OverlayRect is the basic shape, with top, left, width and height. LayoutAxis is a union of horizontal and vertical.

## Gap and padding handles
Lines: 17-59
gapHandleRects creates one rectangle per gap between consecutive children. For a vertical axis the handle starts at the bottom of the first child, takes the leftmost left edge, spans the wider extent of the two and has the height of the gap, never below zero by using Math.max. The horizontal case swaps the axes. paddingHandleRects first finds the inner box: the container itself when there are no children, otherwise the union of the children computed with reduce. It returns a Record keyed by PaddingSide, a union of the four sides, with the band between the container's edge and the inner box on each side.

```mermaid
flowchart LR
A[children boxes] --> B[gapHandleRects]
A --> C[paddingHandleRects]
D[container box] --> C
```

## Insertion line
Lines: 61-95
INSERTION_LINE_PX is two. insertionLineRect places the drop line for inserting at an index. An empty container gets a line along its leading edge. Otherwise the index is clamped into the range, and the children before and after that position are read as possibly undefined. The edge is the midpoint of the gap when both exist, the top or left of the next child, or the end of the previous one, falling back to the container. The line is then drawn centered on the edge using half the thickness.

## Rendered alignment, offsets and spacing
Lines: 97-190
GRID_POSITION is a Record that maps CSS alignment keywords to start, center or end. renderedAlignment reads a Pick of CSSStyleDeclaration with two fields and returns where the container's alignment sits on a three by three grid, with null for values it cannot show, and treats normal main-axis packing as start. OffsetInParent and offsetWithin compute a child's distances to the four sides of its parent. spacingScaleOf returns a function from a step to pixels: it reads a theme token from the computed style when the preset maps the step to one, and otherwise uses quarter-rem steps scaled by the root font size. renderedSpacing reads gap and padding with a pxOrZero helper. layoutBoxOf walks down through display-contents wrappers to the first element that makes a box.

## Marquee, constraints and snapping
Lines: 192-280
marqueeRect builds the box of a drag from two points whichever direction it goes. marqueeHits returns indices of boxes that overlap the marquee, using flatMap to either emit an index or nothing. axisPositionFrom returns an offset under a constraint: center gives the difference of start and end halved, scale gives percentages of the parent size, and other constraints give pixels from each side. GuideLine describes a smart-guide line. nearestSnap loops over all pairs of the moving box's edges and the target edges and keeps the smallest correction within the threshold. snapMove applies the snap on both axes and collects the guide lines that now line up, using edgesX and edgesY, which list the left, middle and right or top, middle and bottom.

```mermaid
flowchart LR
A[snapMove] --> B[nearestSnap]
A --> C[GuideLine list]
D[marqueeHits] --> E[box indices]
```

## Measurement lines and how the crate uses it
Lines: 282-320
MeasureLine holds two points and a rounded length computed with Math.hypot. distanceLines follows Figma's option-hover distances. When the other box contains the selection it draws a line to each of the four sides. Otherwise it finds whether the boxes overlap on each axis, picks where to draw, and adds the horizontal and vertical gap lines, dropping lines of zero length. The overlay components of the design editor use these functions, and they are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> Compare
Compare --> Inside : other contains selection
Compare --> Beside : boxes apart
Inside --> Lines : four side lines
Beside --> Lines : gap lines
Lines --> [*]
```
