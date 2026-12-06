## What this file is for
Lines: 1-4
This file computes how to fit a preview's rendered component into a box. Its header says it fits the slot content, not the padded page around it: scaled down but never up, then centered. It has no imports.

## Types and the identity transform
Lines: 6-23
FitSize has a width and a height. FitRect extends FitSize with an x and a y, which is interface inheritance, so a rectangle is a size with a position. FitTransform holds a scale and an x and y offset, described as a translate followed by a scale with a top-left origin. IDENTITY is a constant transform with scale one and no offset, returned when nothing can be fitted.

```mermaid
classDiagram
FitSize <|-- FitRect
FitRect --> FitTransform : fitted into
```

## fitContentTransform
Lines: 25-34
fitContentTransform takes a box and a content rectangle in unscaled layout coordinates. If any dimension is zero or negative it returns the identity. Otherwise the scale is the smallest of one, the width ratio and the height ratio, so content never grows. The offsets place the scaled content's center at the box's center: half the box size minus the content's center times the scale, on each axis.

## slotContentRect
Lines: 36-65
slotContentRect takes the inner element and the scale currently applied to it, and returns a FitRect or null. It records the inner element's bounding box as the origin and starts four extremes at infinity. For every element carrying a data-orb-slot attribute it loops over all descendants, not only direct children, since content can overflow its wrapper. It skips elements with zero width and height and widens the extremes. If nothing was found, the left value is still infinity and the function returns null. Otherwise the rectangle is converted back to unscaled layout coordinates by subtracting the origin and dividing by the scale.

```mermaid
flowchart LR
A[slot elements] --> B[slotContentRect]
B --> C[FitRect]
C --> D[fitContentTransform]
D --> E[FitTransform]
```

## How the crate uses it
Lines: 64-65
The FitToBox component in OrbPreview.tsx imports both functions and the FitTransform type for its content mode, feeding the measured rectangle back as the current scale each time it updates.
