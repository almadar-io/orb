## What this file is for
Lines: 1-19
This file is the web implementation of the Painter2D interface from painter2d.ts. It wraps a CanvasRenderingContext2D. The header calls it the only web-coupled part of the drawable pipeline: a native platform provides its own Painter2D and every drawable atom stays unchanged. The host owns the canvas sizing, and this painter owns the context transform and draws. It imports getOrLoadImage from the image cache and several types from painter2d.ts.

## Texture handles and the noise tile
Lines: 21-55
Two WeakMaps link a decoded HTMLImageElement and a TextureHandle in both directions, so resolveTexture returns the same handle object across frames and blit can recover the image without leaking DOM types through the shared interface. noiseHash is a deterministic hash from a pair of numbers to a value between zero and one, using sine and the fractional part, so the grain is the same every paint and needs no random state. NOISE_CELLS is 32. makeNoiseTile creates a small canvas and fills each cell with a random-looking alpha, then returns it for use as a pattern.

```mermaid
flowchart LR
A[noiseHash] --> B[makeNoiseTile]
B --> C[CanvasPattern]
```

## createWebPainter helpers
Lines: 57-100
createWebPainter takes a context and an optional onAssetLoad callback, and keeps closure variables for the viewport size and a pattern cache. tracePoly builds a path from points. toCanvasPattern turns a noise or image style into a pattern. The parameter type uses Extract on PaintStyle to pick only those two kinds. It caches by the JSON of the style. An image still loading returns a transparent color, and a repaint fills it in later. A scale other than one is applied with a DOMMatrix. toCanvasStyle returns strings as they are, passes patterns on, and builds linear, conic or radial gradients, adding each color stop.

## The returned Painter2D object
Lines: 102-179
The object literal implements every method of the interface. setViewport records the size and sets the transform to the device pixel ratio. clear clears the rectangle. save, restore, translate, scale and rotate delegate to the context. setAlpha, setShadow, setBlend, setLineDash and setBlur set context properties, using null to reset them, and clipPath clips to a Path2D built from the path string. resolveTexture loads an image and returns a cached handle with its natural size. blit finds the image by handle and draws it, taking the destination size from the destination, the source or the texture. blitTransformed saves the context, applies the affine matrix, draws the source rectangle at its own coordinates and restores.

```mermaid
sequenceDiagram
participant Atom as Drawable atom
participant Painter
participant Ctx as 2D context
Atom->>Painter: resolveTexture url
Painter-->>Atom: TextureHandle
Atom->>Painter: blit handle
Painter->>Ctx: drawImage
```

## Shape and text verbs
Lines: 181-234
fillRect, strokeRect, fillPoly, strokePoly, fillEllipse, strokeEllipse, fillPath and strokePath each convert the paint style, set the context's fill or stroke style and line width, which defaults to one, and draw. The polygon verbs return early with no points. Ellipses use a full circle of two pi radians. text sets the font if one is given, the color, the alignment defaulting to left and the baseline defaulting to alphabetic, then fills the text. The default parameter values in the signatures supply optional arguments. The drawable pipeline elsewhere creates one of these painters per canvas, and those callers are defined elsewhere.
