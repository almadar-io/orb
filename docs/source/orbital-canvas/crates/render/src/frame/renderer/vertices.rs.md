## What this file is for
Lines: 1-4
This file builds vertices for quads, polygon fans, sprites and textured triangles, all in normalized device coordinates. It sits in the renderer module of the frame painter. The line use super star pulls in everything the parent module imports, such as Rect, Vec2, SpriteVertex and Vertex, which are defined elsewhere.

Every function here is pub(super), so only the parent renderer module can call them.

## Sprite vertices
Lines: 5-67
The function sprite_vertices turns one sprite command into six vertices, which is two triangles. It takes a source rectangle in pixels, a destination rectangle, the sheet size, a rotation, an opacity, a pair of flip flags, an optional tint and the target size. Tuple patterns in the parameter list destructure the sizes and flags directly.

UVs come from dividing the source rectangle by the sheet size, with max one guarding against zero. A flip swaps the UV extents using std mem swap. The destination corners are rotated about the destination center using sin_cos, then converted by to_ndc. Opacity is clamped and rides the vertex alpha, and a tint replaces the white vertex colour, with its alpha multiplied by the opacity. A local closure named corner captures the center, sin, cos and destination, which shows how closures borrow their environment. The function returns a fixed size array of six vertices.

```mermaid
flowchart LR
A[Source rect] --> B[UVs]
C[Dest rect] --> D[Rotate]
D --> E[to_ndc]
B --> F[SpriteVertex x6]
E --> F
```

## Textured triangles and coordinate conversion
Lines: 68-100
The function textured_triangle_vertices builds three vertices from three points and three UV pairs. A flag says whether the UVs are in pixels, in which case they are divided by the sheet size, otherwise they pass through. It builds the array with std array from_fn, which calls a closure for each index and fills a fixed size array without a loop and a push.

The function to_ndc maps pixel coordinates into the minus one to one range, and flips the vertical axis because pixel y grows down while clip space y grows up.

## Quads
Lines: 101-145
The function push_quad appends two triangles covering a rectangle to a Vec of Vertex, taking the vector by mutable reference. The comments name the order: top left, bottom left, top right, then top right, bottom left, bottom right. The color array is copied once by dereferencing the borrowed reference.

## Polygon fans and how the crate uses them
Lines: 146-173
The function push_poly_fan draws a convex polygon as a triangle fan around the first point. It returns early when fewer than three points exist, then loops from one to len minus one and pushes the first point, point i and point i plus one. Concave polygons are not handled here.

```mermaid
flowchart LR
A[Points] --> B[Point zero]
A --> C[Point i]
A --> D[Point i plus one]
B --> E[Triangle]
C --> E
D --> E
```

The renderer's sprite and vector layer code calls sprite_vertices, the quad and fan helpers feed the plain colour pipeline, and the vertex types are defined in other files of the renderer.
