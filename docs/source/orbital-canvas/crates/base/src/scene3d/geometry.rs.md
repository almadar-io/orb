## What this file is for
Lines: 1-60
This file builds meshes for the basic 3D shapes. Its comment says they reproduce three.js r160's geometries vertex for vertex: positions, normals, UVs, index order and each shape's local frame, so a scene moved off three.js tessellates and textures the same. Front faces wind counter-clockwise.

Every builder returns a Result of MeshData, defined in the model module next door, or a GeometryError. GeometryError is a tuple struct around a String with a public field. The helper finite_positive takes a slice of value and name pairs and returns an error for any value that is not finite or not above zero. The question mark operator in each builder passes that error up.

cuboid builds a box. The type alias CuboidSide names a tuple of eight values describing one face, and an array of six of them lists the faces in three's order. The loop destructures each tuple in the for pattern, writes four vertices per face into positions, normals and uvs, and pushes six indices for two triangles. Indexing a fixed array by a runtime axis number lets one loop serve all six faces.

```mermaid
flowchart LR
A[finite positive] --> B[cuboid]
A --> C[sphere]
A --> D[cylinder]
A --> E[5 more builders]
B --> F[MeshData]
```

## Sphere and cylinder
Lines: 61-197
sphere takes a radius and segment counts, raises the counts to at least three and two with max, and builds a grid of rows. Each vertex is computed from two angles with sin and cos from f32; the normal is the position divided by its length, and a pole's u is offset by half a segment as three does. The grid keeps the vertex numbers in a Vec of Vec of u32 so indices can name neighbours. The index loop skips the degenerate triangle at each pole.

cylinder validates that the radii are zero or more and not both zero, and builds a side from two rings with a slope-based normal. Then a loop over the array top and bottom adds a cap, skipped with continue when its radius is zero, which is why a zero top radius is a cone. Cap winding depends on the sign. The loop shows early skipping inside a for loop and expression if used for values.

## Lathe, arcs and capsule
Lines: 198-309
lathe is a private function that revolves a list of two-dimensional points around the Y axis. It first computes a normal for each point from the edges on either side, normalizing when the length is above zero, then writes a ring of vertices per segment angle and the indices between rings. It takes a slice of fixed arrays, so no copy is made.

arc_points returns a Vec of points along a counter-clockwise arc after wrapping the angle difference into a range, and builds them with a range, map and collect. capsule builds the profile as two quarter arcs joined by a line. It uses a local closure called push that captures the points vector mutably and drops consecutive equal points, which mirrors Path.getPoints. The result is the lathe of those points.

## Torus, plane, circle and polyhedron
Lines: 310-447
torus loops over tubular and radial angles, computes a position and a normal as the difference between the point and the ring centre, and joins the grid into triangles. plane returns a four vertex MeshData built with a struct literal and vec with repeated elements. circle builds a centre vertex plus a fan of rim vertices.

polyhedron takes authored positions by value, faces by slice and optional UVs. It refuses non-finite numbers, a UV count that differs from the vertex count, no faces, an index past the vertices, and a zero-area face. For each face it computes a cross product, adds the unnormalized result to each corner's normal, which weights by area, and then normalizes each normal, falling back to up. A mutable iteration over normals changes values in place. It uses unwrap_or_else to build default UVs only when needed.

```mermaid
flowchart LR
A[positions and faces] --> B[check faces]
B --> C[add face normals]
C --> D[normalize]
D --> E[MeshData]
```

## Tests and how the crate uses it
Lines: 448-550
The tests check vertex and index counts against three r160, a sphere vertex position and pole UV, that every primitive winds counter-clockwise toward its normals and has equal length arrays and valid indices, that non-positive sizes are refused, and that bad polyhedron faces are refused.

The builders are public. The module that tessellates and maps a canvas node, defined elsewhere in scene3d, would call them to produce the MeshData it renders.
