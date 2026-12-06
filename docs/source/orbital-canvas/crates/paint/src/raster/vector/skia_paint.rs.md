## What this file is for
Lines: 1-73
This file translates packet paints, gradients, fill patterns, strokes and paths into the types that tiny-skia draws. It is a child of the vector module and uses use super::star to see the parent's imports, including the renamed tiny_skia types. Every function is pub(super), so the sibling files can call them but they are not public API. In the parent they are imported privately with a use line.

color clamps four floats to zero through one and builds a tiny_skia Color, falling back to transparent with unwrap_or when the constructor returns None. paint wraps a color in a Paint with anti-aliasing on; the return type has a static lifetime because the paint holds no borrowed shader. sk_gradient_stops maps packet stops to tiny_skia stops with an iterator map and collect.

conic_color finds the color at a progress value between stops. It returns transparent black for no stops with let else, walks pairs of stops, and interpolates with std::array::from_fn, which builds a four element array from a closure over the index. conic_pixmap paints a conic gradient into a pixmap because tiny_skia has no conic shader. It sorts a copy of the stops with total_cmp, transforms the center by the transform, and for each pixel computes an angle with atan2 and rem_euclid, turning it into a fraction of a turn, then looks up the color and premultiplies it.

```mermaid
flowchart LR
A[paint_gradient_path] --> B[sk_gradient_stops]
A --> C[conic_pixmap]
C --> D[conic_color]
```

## Gradients
Lines: 74-146
paint_gradient_path fills or strokes a path with a gradient. A match on the Gradient enum builds a shader: a LinearGradient from two points, or a RadialGradient from a center and radius. Both constructors return an Option, and let else returns early on None. The conic arm builds a texture and wraps it in a Pattern shader, draws immediately, and returns, while the other arms fall through to a shared ending that picks stroke or fill with an if let on the optional stroke. The optional stroke argument is the way one function serves both fills and strokes.

## Pattern tiles
Lines: 148-196
pattern_tile makes a Pixmap tile for a FillPattern. The Noise variant builds a thirty-two pixel tile with a small hash of the coordinates, the sine and fract trick familiar from shaders, scaled by the pattern's alpha and tint, and writes premultiplied pixels. The Image variant fetches bytes through the asset module, decodes a raster with image::load_from_memory or rasterizes an SVG at its intrinsic size, and copies the pixels into a pixmap with zip, premultiplying each. The question mark operator on Options runs through the whole arm, so any missing step produces None. premultiplied_color converts four floats into a premultiplied byte color.

## Strokes
Lines: 198-221
sk_stroke converts the packet's Stroke into tiny_skia's. Width is clamped to non-negative, caps and joins are mapped by two match expressions, and struct update syntax with the double dot fills the rest from the default. If a dash is declared, an odd number of intervals is doubled with extend_from_within so the pattern has even length, as the dash API requires, and StrokeDash::new returns an Option stored into the field.

## Paths
Lines: 223-311
arc_to appends an elliptical arc as cubic segments of at most a quarter turn. It limits the sweep to one full turn with copysign, joins to the current point with a line or starts a subpath, divides the sweep into pieces, and uses the standard cubic approximation constant derived from the tangent of a quarter of each step.

build_path walks a slice of PathSegment values and matches each variant: MoveTo, LineTo, Arc, CubicTo and Close. A flag named has_point keeps a LineTo or CubicTo with no current point from failing, making it start a subpath. builder.finish returns an Option, and is None for an empty path, which is why callers use let else on it.

The parent module's draw_command, the glyph code and the bounds code call build_path, paint, sk_stroke, paint_gradient_path and pattern_tile.
