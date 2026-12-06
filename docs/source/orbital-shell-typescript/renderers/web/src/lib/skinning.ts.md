## What this file is for
Lines: 1-17
This module handles two-dimensional skeletal mesh deformation by linear blend skinning. The header explains the model: a skinned mesh is a bind-pose triangle mesh whose vertices carry bone weights. A pose rotates each bone about its own pivot, in degrees relative to the bind pose, and each vertex follows a weighted blend of its bones' transforms. Bones form a forward-kinematics chain by parent name. The pure math lives in orbital-core-base, and this module crosses the installed kernel bridge. All coordinates share one local space, and u and v are normalized texture coordinates. It imports kernelEvaluator from core.

## Data types
Lines: 19-52
Affine2D is a tuple of six numbers, a fixed-length array type. SkinWeight pairs a bone index with a weight. SkinVertex has a position, u and v, and a list of weights. SkinMesh has vertices and triangles, each triangle a tuple of three indexes. BoneDef holds a name, a parent that is a string or null, a pivot and a tip, both pairs of numbers. Pose is a Record from a bone name to a rotation in degrees.

```mermaid
classDiagram
SkinMesh --> SkinVertex : vertices
SkinVertex --> SkinWeight : weights
SkinWeight --> BoneDef : bone index
```

## Kernel bridge functions
Lines: 54-81
composeAffine, invertAffine, applyAffine, computeWorldMatrices, skinVertices and triangleAffine each call a method on the kernel evaluator. The arguments are turned into JSON text with JSON.stringify and the answer is parsed back with JSON.parse and given its result type by a cast. The comments say the rig math is owned by orbital-core-base and crossed through the installed kernel, so there is no second copy in the renderer. invertAffine takes a bone index, which the kernel names when the matrix is singular. triangleAffine may return null.

## Mesh cache and rig bundles
Lines: 83-129
meshCache is a Map from url to a mesh, null for a failed fetch or undefined while in flight. RigBundleClip and RigBundle describe the exporter's payload: a mesh, bones and named clips. isRigBundle is a type predicate, a function whose boolean result narrows the argument's type, true when a mesh or bones key is present. getRigBundle returns the cached value when the url is known. Otherwise it marks the url in flight, fetches, throws on a bad status, checks the shape so an error payload is never cached as a mesh, stores the result and calls onReady. A failure stores null and still calls onReady so fallback art can show.

```mermaid
stateDiagram-v2
[*] --> Unknown
Unknown --> InFlight : first request
InFlight --> Cached : fetch ok and shape valid
InFlight --> Failed : error
Cached --> [*]
Failed --> [*]
```

## Skin mesh loader and bounds
Lines: 131-154
getSkinMesh is the older form of the loader. It shares the cache and the in-flight marker but skips the shape check. skinMeshFailed returns true when the cached entry is null. vertexBounds asks the kernel for the minimum and maximum of a list of points and returns null for an empty list. The painter and hit tests of the drawable atoms elsewhere call these functions, and they are defined elsewhere.
