## What this file is for
Lines: 1-42
This file turns the 2D drawables of a 3D scene into flat triangle meshes. Its comment lists the pieces: path flattening with the 2D painter's segment rules, nonzero fills, butt-capped mitred strokes, three's RingGeometry, textured quads, and the normal-offset shell an outline draws around authored triangles. Everything is built in the XY plane facing +Z.

TessError is a tuple struct around a String, with a Display implementation that writes the string. The alias P stands for a two-number array, a point. Subpath is a struct of points and a closed flag. MITER_LIMIT is a constant of ten, the canvas miter limit. Three tiny helpers, sub, cross and length, do vector arithmetic on P values without any math library.

## Flattening paths
Lines: 43-196
flatten takes a slice of PathSegment, an enum defined in the packet module elsewhere, and a tolerance, and returns a Vec of Subpath or a TessError. It refuses a tolerance that is not finite and positive. It keeps three pieces of state: the finished subpaths, the current subpath as an Option, and the start point. Three closures do shared work: finite checks a point, begin starts a subpath and pushes the previous one, and open reopens a subpath at the last start after a close. Closures that take their state as arguments avoid borrowing conflicts that a closure capturing it would cause.

The loop matches on each segment. MoveTo starts a new subpath, LineTo pushes a point, CubicTo calls cubic, Arc is broken into quarter-turn cubic pieces using the constant 4 over 3 times tan of a quarter of the step, and Close sets the closed flag. Match must cover every variant, so a new segment type would break the build here.

cubic appends line points to a vector. It estimates the bend from second differences and picks the number of equal steps with a square root, then evaluates the Bernstein form of the cubic.

```mermaid
flowchart LR
A[PathSegment] --> B[flatten]
B --> C[cubic]
B --> D[Subpath]
D --> E[fill]
D --> F[stroke]
```

## Polygon helpers
Lines: 197-267
dedup removes consecutive repeated points and a closing repeat of the first point, using a closure called same that compares with a tolerance scaled by the size of the numbers. signed_area computes the shoelace sum. segments_meet decides whether two segments share a point using orientation tests, with two closures o and on. inside is the even-odd ray test for a point in a polygon. These are private functions used by the fill code.

## Filling with the nonzero rule
Lines: 268-386
fill takes a slice of point vectors and returns a MeshData. It first removes repeated points and drops polygons with fewer than three points. It then builds an edge list with flat_map and a move closure, and checks every pair of edges for crossings, skipping neighbouring edges of the same polygon. A crossing returns an error naming the subpaths, so a bow-tie is refused, not silently lost.

Next it sorts polygons by absolute area, largest first, with sort_by and total_cmp, finds each polygon's parent as the smallest earlier polygon that contains it, and accumulates a winding value from its own direction plus the parent's. A polygon with winding zero is a hole and is skipped. Each other polygon is triangulated with the holes whose parent it is, and the triangles are appended with normals and UVs equal to positions.

triangulate makes the outer ring counter-clockwise and each hole clockwise, then bridges each hole into the ring at the nearest outer vertex it can see, building a merged ring. It returns the ear clipping of the merged ring. The question mark and ok_or_else turn a missing vertex into an error.

## Ear clipping, strokes and rings
Lines: 387-557
ear_clip takes the ring by value and removes one ear at a time. A vertex whose turn is almost zero is dropped, a reflex vertex is skipped, and a convex vertex whose triangle holds no other point is clipped into the output. If a full pass clips nothing it returns an error.

stroke builds a band for each edge of each subpath with half-width offsets on the left of the direction, as two triangles. At each join it computes the outer side of the turn. If the miter length is under the limit it adds a mitred quad as two triangles; otherwise it adds one bevel triangle. The local closure tri appends a triangle to a mesh passed as a mutable argument.

ring builds a band between an inner and an outer radius pair, so an ellipse is possible, and checks radii for being finite and not negative. ellipse reuses circle from the geometry module, converts its error with map_err, and stretches Y.

```mermaid
stateDiagram-v2
[*] --> Ring
Ring --> Ear : convex and empty
Ear --> Ring : clipped
Ring --> Dropped : straight vertex
Dropped --> Ring
Ring --> [*] : three left
```

## Quads, transforms and use by the crate
Lines: 558-738
quad builds a four vertex rectangle with a given UV rect, translate and rotate change positions in place through mutable references, and inflate clones a mesh and pushes each vertex along its normalized normal, refusing a missing or zero normal. The tests check area of a concave outline, hole handling for opposite and same winding, refusal of a crossing outline, a flattened circle, subpath restart after close, stroke area with a mitre, and inflate.

The functions are public so the mapper that lays 2D drawables into a 3D scene, defined elsewhere, can build their meshes from them.
