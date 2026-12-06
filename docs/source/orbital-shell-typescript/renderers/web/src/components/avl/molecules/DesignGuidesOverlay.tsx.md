## What this file is for
Lines: 1-20

This file defines DesignGuidesOverlay, the layer that draws Figma style smart guides and measurement lines over a paused card. The header says the guides are lines an element snaps to while moving and the measurements are distances from the selection, labelled in pixels, and that the file is pure drawing: the geometry comes from lib/selection-geometry through snapMove and distanceLines, which are defined elsewhere.

The imports are React, Box and the types GuideLine and MeasureLine. The types are imported with the type keyword. DesignGuidesOverlayProps has two readonly arrays, guides and measures, and a zoom number whose comment says labels are scaled back so they read the same at any zoom. The readonly modifier on array types means the component promises not to change them. GUIDE_COLOR is the error theme variable.

## The component
Lines: 21-61

DesignGuidesOverlay is a plain function declaration, not a React.FC, with an explicit return type of React.ReactElement or null. If there are no guides and no measures, it returns null, so nothing is drawn. The scale is the inverse of the zoom, with a fallback of 1 for a zoom that is zero or negative.

The outer Box covers its parent with absolute inset zero, ignores the pointer and has a z index of 24. Each guide is a one pixel Box. A vertical guide sits at x equal to g.at and spans from g.from to g.to in y, while a horizontal one swaps the axes. The conditional picks one of two style objects.

Each measure is a line with a centered label inside it. A measure is vertical when the two x values are equal. Its left and top use Math.min, so the box starts at the smaller coordinate, and its length uses Math.abs. The label is a small monospace pill with the length, transformed by scale so the text does not grow or shrink with the canvas zoom. The last line sets displayName.

```mermaid
flowchart LR
A[guides] --> C[DesignGuidesOverlay]
B[measures] --> C
D[zoom] --> C
C --> E[Lines and labels]
```

## How the crate uses it
Lines: 63-63

The file exports the props type and the function. The paused card editor that supplies the guides and measures is defined elsewhere.
