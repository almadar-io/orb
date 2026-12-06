## What this file is for
Lines: 1-14
This file defines Painter2D, the portable two-dimensional draw seam. Its header says every drawable atom paints through a small verb set, so a scene stays a pure descriptor tree with no canvas context of its own. The web implementation, createWebPainter, wraps a context, and a native platform ships its own implementation of the same interface. The file is DOM-free, so any target can import it. Coordinates are pixels in the painter's current transform, and mapping from scene positions to pixels belongs to the host projector.

## Small value types
Lines: 16-56
TextureHandle is an opaque handle with a readonly width and height, since the painter owns what it points to. BlitDest is a destination rectangle whose w and h are optional, meaning the natural size, and BlitSrc is a source sub-rectangle for an atlas frame. PainterPoint is a vertex. TextStyle holds a color and optional font, align and baseline, borrowing CanvasTextAlign and CanvasTextBaseline from the DOM typings. PainterShadow holds a color and a blur.

## Paint styles
Lines: 58-84
PainterGradientStop pairs an offset from zero to one with a color. PainterGradient is a discriminated union, a union whose members share a literal kind field, here linear, radial and conic, so a switch on kind narrows to the right members. PainterPattern is another union of noise and image patterns. PaintStyle is a union of a plain CSS string, a gradient or a pattern, and every fill and stroke verb accepts it.

```mermaid
flowchart LR
A[PaintStyle] --> B[CSS string]
A --> C[PainterGradient]
A --> D[PainterPattern]
```

## The Painter2D interface
Lines: 86-138
Painter2D lists the verbs. Surface verbs are setViewport and clear. State verbs are save, restore, translate, scale, rotate, setAlpha, setShadow, setBlend, setLineDash, setBlur and clipPath. A null argument clears shadow, blend, dash or blur. Texture verbs are resolveTexture, which returns a handle or null while a load is still under way, plus blit and blitTransformed, which takes a six-number affine tuple. Shape verbs are fillRect, strokeRect, fillPoly, strokePoly, fillEllipse, strokeEllipse, fillPath and strokePath, with paths in SVG d syntax. The last verb is text. An interface is a contract, so web and native painters can differ in how they implement it.

```mermaid
classDiagram
Painter2D --> TextureHandle : resolveTexture
Painter2D --> PaintStyle : fill and stroke
Painter2D --> TextStyle : text
Painter2D --> PainterShadow : setShadow
```

## How the crate uses it
Lines: 137-138
The web implementation lives in webPainter2d.ts, and drawable atoms elsewhere in the renderer paint through this interface. Native shells implement the same contract on their own side.
