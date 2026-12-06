## What this file is for
Lines: 1-50
This file answers two questions for the vector layer of orbital-canvas-paint: what area a draw command or a run of commands can paint, and which commands the vector layer draws at all. It is a child module of the vector module and starts with use super::star, so it sees DrawCommand, PathSegment, Stroke, Rect, Vec2 and the text helpers that the parent imports.

RunBounds is a Copy enum with three variants: Empty for a run that paints nothing, Box with four float edges, and Anywhere for a command whose reach is unknown. Using an enum means every consumer must handle the unknown case. The union method merges two bounds with a match on a tuple of both values. The first arm, using or patterns, makes Anywhere win, the second makes Empty give way to the other side, and the third takes the min and max edges of two boxes. The grow method widens a box by a margin and leaves other variants alone through a catch-all binding named other.

## Path bounds and the text ink cache
Lines: 51-151
path_bounds builds a path from segments with build_path, defined in the parent, and returns Empty when there is none, using let else. It reads the bounding rectangle, grows it by twice the stroke width to cover a mitre, with Option::map and unwrap_or for the no stroke case.

Text outlines are costly, so the file keeps a cache. TEXT_BOUNDS_CACHE_ENTRIES caps it at 16384, and TextBoundsKey is a tuple type alias holding the text, the position and size as raw bits, an alignment code, a bold flag and the font family. Floats are stored with to_bits because floats are not Hash or Eq. TextBoundsCache holds a pair of generation numbers, one for fonts and one for assets, and a HashMap. Its get method clears the map when the generations differ, so a newly added font or loaded asset invalidates every entry. Its put method refuses a stale write and clears the map when full.

The cache lives in a function-local static OnceLock around a Mutex. Callers lock it and use unwrap_or_else with PoisonError::into_inner so a panic in another thread does not break later calls. text_ink_bounds computes the key, returns a hit if present, otherwise calls text_path and maps the path bounds to a four float array, then stores it. The function text_bounds_cache_len exists only under cfg test.

```mermaid
flowchart LR
A[text_ink_bounds] --> B[TextBoundsCache]
A --> C[text_path]
B --> D[font generation]
B --> E[asset generation]
```

## Bounds for every command
Lines: 153-284
command_bounds is a long match on the DrawCommand enum, defined elsewhere. Path, GradientPath and ClippedPath share one arm by an or pattern that binds the same names in each alternative. A Line yields its endpoints box grown by twice its width. A Text command gets its ink bounds, grows them by halo width plus a small fraction of the size, rotates the four corners about its position using sin_cos and array map, and folds the minimum and maximum of each axis. Blurred and Shadow grow by three times their spread, and Shadow first unions its children with fold. Quad, Sprite, Poly, TexturedTriangle and the Sdf family are covered by rect and point helpers, with Sdf also adding an offset shadow box. SdfBlend unions its two parts. Faded scales its child bounds about an origin with a small closure. The last arm lists commands that can paint anywhere, such as Clear, Particles and Scene3D, and returns Anywhere. Because the match has no wildcard, adding a new DrawCommand variant elsewhere forces a compile error here.

## Helpers, run bounds and predicates
Lines: 286-361
rect_bounds returns the plain box for an unrotated rectangle, and for a rotated one it uses the circle through the corners, the hypotenuse over two, which holds the rectangle at any angle. points_bounds folds a slice of points through union. run_bounds folds command_bounds over a slice of references.

is_vector uses the matches macro to say which commands the vector layer draws. uses_image_pattern and uses_text recurse through the wrapper commands Blurred, Shadow and AdditiveGroup, using the iterator method any, so a caller knows when a run must be redrawn after an image arrives or a font is added.

The parent vector module and the renderers use these functions to cull, to cache runs and to decide invalidation.
