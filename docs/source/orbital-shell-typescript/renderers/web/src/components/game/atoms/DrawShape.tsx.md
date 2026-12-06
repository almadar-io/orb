## What this file is for
Lines: 1-23
This file declares draw-shape, the neutral vector fill and stroke drawable atom. The header says one descriptor, DrawShapeProps, has two backends: paintShape in this file for 2D, and a ground-plane mesh in the 3D scene of orbital-canvas. It paints a cell footprint, a rectangle, an ellipse, a polygon or an SVG path, and every genre use listed in the header is the same atom with different geometry, composed in .lolo and not here.

Imports are mostly type-only: ScenePos from core, painter types from lib/painter2d, DrawableAnchor, DrawableBase and PaintFn from the drawable contract, and Point from the shared core folder. Two imports are values: isValidScenePos and DrawableRegistryContext, plus useContext from React.

```mermaid
flowchart LR
A[DrawShapeProps] --> B[applyShapeAnimation]
B --> C[paintShape]
D[gradientStyle] --> C
E[patternStyle] --> C
A --> F[DrawShape]
```

## Option types
Lines: 24-94
ShapeKind is a union of literal strings for the shape kinds. DrawShapeBlendMode lists the canvas composite operations one by one, so the pattern schema carries a real enumeration instead of a free string.

DrawShapeGradientStop is a type alias for PainterGradientStop, so the stop shape is defined once in the painter. DrawShapeGradient has a kind of linear, radial or conic plus optional from, to, center, radius and angle fields, and a required stops array. All coordinates are world units relative to the cell's projected top-left, and a gradient overrides fill.

DrawShapeFillPattern describes a noise or image texture painted over the fill, and DrawShapeShadow is a colour and a blur. Optional fields document their defaults in comments.

## Animation types
Lines: 96-134
DrawShapeKeyframe has an at position and many optional overrides: offsets, rotate, opacity, radii, size, stroke width and dash offset, blur, fill, stroke and shadow. DrawShapeAnimation holds durationMs, startMs, loop and keyframes. The comment says the host runs a paint clock while any drawable declares an animation. Numeric tracks interpolate, strings hold the previous keyframe, and shadow interpolates blur but holds colour.

## Corners, materials and backdrop
Lines: 136-167
DrawShapeCornerKind is a union of round, bevel, notch and scoop. DrawShapeCorners carries four radii and an optional kind. DrawShapeMaterial is a shader fill: WGSL source defining shade, up to eight numeric parameters, a live flag, and optional ids of render targets it samples. DrawShapeBackdrop describes a blur of the frame painted so far behind the shape, with an optional tint and saturate. These two are noted as orbital-painter features, so the plain 2D painter in this file does not implement them.

## The props
Lines: 169-236
DrawShapeProps extends DrawableBase and fixes type to draw-shape. Required fields are shape and position. Optional fields cover anchor, rectangle size, ellipse radii, offsets, poly points, SVG path d, scale, fill and its gradient and pattern, stroke and its gradient and dash, blendMode, blur, rotate and pivot, shadow, animation, opacity, corners, arc fields, polygon fields, material and backdrop. Several are valid for one shape kind only, and the comments say which.

## Animation resolving
Lines: 238-321
NUMERIC_TRACKS is a const array of the keys that interpolate. isAnimatedShape checks for a positive duration and some keyframes. lerp is the linear blend.

applyShapeAnimation is pure and returns the same node when nothing plays, or a merged copy. It sorts the keyframes, finds the cycle position t, and defines a generic inner function trackValue over keys of DrawShapeKeyframe, so the return type follows the key. For each numeric key, then for fill and stroke, it copies a found value into the copy. The shadow gets special handling: when two keyframes bracket t it keeps the earlier colour and interpolates blur, otherwise it uses the held value. The optional chaining operator on prevSh?.shadow safely reads a value that may be missing.

```mermaid
sequenceDiagram
paintShape->>applyShapeAnimation: rawNode and time
applyShapeAnimation->>applyShapeAnimation: trackValue per key
applyShapeAnimation-->>paintShape: merged node
```

## Style helpers
Lines: 323-363
gradientStyle maps a world-unit gradient to a painter gradient in pixel space, as origin plus world times scale. It returns undefined when the geometry a kind needs is missing, for example no from and to for a linear gradient. patternStyle turns a fill pattern into a painter style and divides the scale by a unit so grain stays constant in pixels under group scaling. Both are private to the module because they are not exported.

## Painting
Lines: 365-482
paintShape is a constant typed as PaintFn of DrawShapeProps, so its parameters are painter, node and a draw context. It resolves animation when the clock is above zero and returns early for an invalid position. It saves painter state, applies alpha, projects the position, and divides stroke width, dash and blur by the group scale, because the comments say strokes must not thicken under a group transform while canvas shadow blur ignores transforms.

Rotation translates to a pivot, rotates, and translates back. The string none is treated as no paint, since an invalid canvas style assignment would silently keep the previous colour.

A switch on node.shape handles cell, rect, ellipse, poly and path. Each fills, fills the pattern and strokes using the projector for geometry. The ellipse comment records a past bug where radiusY defaulted after scaling and was multiplied twice. The path case translates and scales by tile width, so it compensates dash, blur, pattern and stroke by that scale. Other shape kinds such as capsule, arc and polygon fall through this switch and are left to the orbital painter. The function ends by restoring the painter.

## The stub and how it is used
Lines: 484-501
DrawShape reads the registry context and, if present, registers a node with type draw-shape. It drops opacity when it is zero or less, an observable choice, and then returns null. It is also the default export. The Canvas2D host and the paint dispatch are defined elsewhere and call paintShape and isAnimatedShape.
