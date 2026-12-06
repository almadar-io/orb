## What this file is for
Lines: 1-54
This file holds the pure math for 2D puppet rigs: bones arranged in a parent tree, a mesh of weighted vertices, and the transforms that move the mesh when bones rotate. Its first comment says the same code is shared by the native canvas and the web kernel bridge, so there is one source of truth for the maths. It does no drawing.

The imports are serde's Deserialize and Serialize and a BTreeMap. SkinError is an enum deriving Clone, Debug, PartialEq, Eq and thiserror::Error. Each variant carries named fields and an error attribute with a message template, so the Display text is generated from the fields. The variants cover an unknown parent, a parent cycle, a bone index out of range, a singular bind matrix, a bad triangle index and a vertex with no positive weight. An error enum like this makes every failure a typed value that callers match on instead of a string.

Three type aliases follow. Affine2D is an array of six f64, the usual two by three matrix layout. Pose maps bone names to rotation angles in a BTreeMap, which keeps keys sorted so iteration is deterministic. IDENTITY is a const matrix.

The data structs SkinWeight, SkinVertex, SkinMesh and BoneDef derive Serialize and Deserialize so rigs can be read from JSON. BoneDef marks parent with serde default, so a missing field becomes None. A pivot and a tip are two element arrays.

```mermaid
classDiagram
SkinMesh --> SkinVertex : vertices
SkinVertex --> SkinWeight : weights
BoneDef --> BoneDef : parent name
SkinError <|-- Singular
SkinError <|-- ParentCycle
```

## Affine helpers
Lines: 56-98
The function compose_affine multiplies two affine matrices written as six numbers, applying b first and then a. It is plain array indexing and arithmetic. The function invert_affine returns Result<Affine2D, SkinError>. It computes the determinant and, if it is not finite or is nearly zero, returns the Singular error carrying the bone index the caller passed in. Using Result with a question mark at the call site is how Rust propagates such failures without exceptions. The apply_affine function transforms one point.

The private function rotation_about builds a rotation by an angle in degrees around a pivot. It converts degrees to radians and uses sin_cos to get both values at once. The last two entries translate the pivot back so the pivot stays fixed.

## Forward kinematics
Lines: 100-141
The function compute_world_matrices takes a slice of bones and a borrowed pose and returns one world matrix per bone, or an error. Inside it defines a nested function, resolve, which is recursive. It takes the bone index, the shared inputs, a cache of Option<Affine2D> and a visiting flag array. The cache turns the recursion into memoization, so each bone is computed once. The visiting array detects cycles: reaching a bone that is already being visited returns ParentCycle.

For a bone with a parent name, it searches with rposition, which finds the last matching name, and maps a missing result to UnknownParent with ok_or_else, which builds the error only when needed. It then recurses into the parent, composes the parent matrix with the local rotation read from the pose, defaulting to zero degrees, and stores the result. The outer code builds the two vectors with the vec! macro and collects an iterator of Results into a single Result of a Vec. That collect pattern stops at the first error.

```mermaid
flowchart LR
A[Pose] --> B[resolve]
C[BoneDef list] --> B
B --> D[rotation_about]
B --> E[compose_affine]
E --> F[World matrices]
```

## Skinning and triangle mapping
Lines: 143-214
The function skin_vertices computes each vertex's deformed position. A vertex with no weights stays where it is. Otherwise, for each weight it looks up the bind and current matrices with get, turning a missing index into BoneIndex, composes the current matrix with the inverse bind matrix, moves the vertex through it, and adds the result scaled by the weight. This is linear blend skinning. The error value is built once and cloned for the first lookup while the second consumes it, a small example of ownership.

The function triangle_affine solves for the affine transform that maps three source points to three destination points, using the determinant formula, and returns Option because a degenerate triangle has no answer. A closure named row computes one output axis, borrowing the surrounding values. The function vertex_bounds returns the min and max of a point list as Option<[f64; 4]>. The question mark on first() returns None early for empty input, and a fold accumulates the bounds.

## Tests and use
Lines: 216-305
The tests check that rotating a bone ninety degrees sends the point one zero to zero one, and that triangle_affine maps the source corners exactly onto the destination. Others check that an unknown parent and a cycle give the right errors, that a singular matrix is rejected, that an out of range bone index is reported with its vertex, and that a weightless vertex passes through unchanged. Because SkinError derives PartialEq, the tests compare whole Result values with assert_eq.

The file itself says the module is shared by native Canvas and the web kernel bridge. The crate root declares it as the skinning_2d module under the geometry group. The NoPositiveWeight and TriangleIndex variants are defined here but not used in this file, so their callers live elsewhere.
