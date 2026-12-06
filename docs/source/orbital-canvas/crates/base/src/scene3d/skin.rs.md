## What this file is for
Lines: 1-23
This file does skinning on the CPU. Skinning bends a mesh with bones: each vertex follows up to four joints, weighted. The comment says the result follows three.js's SkinnedMesh shader chunks exactly. The posed mesh comes out in the mesh's own object space, so the renderer draws it with the mesh's world transform like any other mesh, with no skinning pipeline and the same on WebGL2.

The file imports MeshData from the model module and Mat4 and Vec4 from glam. SkinError is an enum with two variants and derives thiserror::Error. The error attribute on each variant gives its message with fields in braces. Count carries a static string slice naming what was counted, the entries and the vertices. Joint carries the vertex, the joint and the number of bones. thiserror writes the Display and Error implementations from these attributes.

```mermaid
classDiagram
SkinError <|-- Count
SkinError <|-- Joint
```

## Bone matrices and weights
Lines: 24-44
bone_matrices takes two slices of Mat4 and returns a Vec. It zips the two iterators, so it stops at the shorter one, multiplies each world matrix by its inverse bind matrix, and collects. The star operator copies the matrices out of the references.

normalize_skin_weights takes a mutable slice of four-weight arrays. For each vertex it computes one over the sum of absolute values, which is the unit Manhattan length. If the scale is finite it multiplies each weight, using the array map method. If the sum was zero the scale is infinite and the vertex binds fully to its first joint.

## skin_mesh
Lines: 45-108
skin_mesh takes a mesh by reference, the joints as u16 four-arrays, the weights, the bones, and a bind and bind inverse matrix. It returns a Result of a new MeshData. First it checks that joints and weights have as many entries as there are vertices, looping over an array of name and count pairs and returning the Count error.

For each vertex it gathers four bone matrices. A joint past the bones is accepted only if its weight is exactly zero, in which case it uses a zero matrix; otherwise it returns the Joint error. The match with Some, a guarded None and a plain None shows pattern guards. The position is moved by bind, blended as a weighted sum of matrix times vertex, and moved back by bind inverse. The normal is transformed by the blended matrix with a w of zero, so translation does not affect it. The result clones uvs and indices unchanged.

```mermaid
flowchart LR
A[bone matrices] --> B[skin mesh]
C[normalize weights] --> B
B --> D[posed MeshData]
```

## Tests and how the crate uses it
Lines: 109-240
The tests use hand computed numbers: a rotated bone moves two vertices to known positions and changes normals, the bind inverse brings the result back to object space, weights normalize and an all-zero vertex binds to joint zero, and an unknown joint is an error only when it carries weight. A wrong count is reported with the Count variant.

The three functions are public. The code that maps a skinned canvas node, defined elsewhere, calls them to produce a posed MeshData for the renderer.
