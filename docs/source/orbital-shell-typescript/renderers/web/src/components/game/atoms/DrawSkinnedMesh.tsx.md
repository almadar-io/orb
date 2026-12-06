## What this file is for
Lines: 1-31
This file declares draw-skinned-mesh, the skeletal mesh drawable. It paints a bind-pose triangle mesh deformed by linear blend skinning, with each triangle painted from a texture. The header calls it the general primitive for animated 2D puppet rigs: a pose rotates each bone about its pivot, the lib/skinning module computes the deformed vertices, and every triangle is blitted through an affine map from its UV triangle to its painted triangle, clipped to the triangle so seams do not bleed.

Besides types it imports value functions from lib/skinning (computeWorldMatrices, getRigBundle, isRigBundle, skinMeshFailed, skinVertices, triangleAffine), an image status lookup, the drawable contract and a logger from @almadar/logger. Two module-level values follow: skinnedLog, a logger named for the pattern, and loggedMissing, a Set of strings.

```mermaid
flowchart LR
A[resolveRig] --> B[paintSkinnedMesh]
C[resolveSkinPose] --> B
B --> D[paintMeshPass]
E[skinVertices] --> D
F[triangleAffine] --> D
```

## Logging and small helpers
Lines: 33-63
warnMissingOnce takes a reason from a three-value literal union and the node. It builds a key from the reason and the asset and mesh URLs and returns if the key is already in the Set. Otherwise it records the key and logs once. This is a dedup of log spam in a function that runs every frame, using a Set held in module scope.

WEIGHT_PALETTE is built with Array.from and a length of ten, mapping each index to an HSL string whose hue steps by 36 degrees. dominantBone loops over a vertex's weights, destructuring each into bone and w, and returns the bone with the largest weight or minus one.

resolveSkinPose is exported. It uses an explicit clip first, otherwise the node's clip, and when a frame is set it takes the frame index modulo the number of frames. Without that it returns the static pose or an empty pose, meaning the bind pose.

## The props
Lines: 65-98
DrawSkinnedMeshProps extends DrawableBase with type draw-skinned-mesh. It needs a position, an asset used as the texture and a bones array of BoneDef. Optional fields are mesh inline, meshUrl for a fetched mesh or rig bundle, pose, clip, clipName, frame, opacity, weightsOverlay and ghost for an onion skin pass. BoneDef, Pose, RigBundle, SkinMesh and SkinVertex are defined in lib/skinning, not here.

ResolvedRig is a private interface with mesh, bones and an optional clip.

## Resolving the rig
Lines: 100-127
resolveRig returns ResolvedRig or undefined. When meshUrl is set it asks getRigBundle, passing the context invalidate callback so the host repaints when the fetch ends. Undefined from that means the fetch is in flight. A type guard function isRigBundle tells a bundle from a bare SkinMesh. Inline props win over the bundle, and the nullish operator and optional chaining carry the fallbacks. It returns undefined without a mesh or without bones.

pixelUVByMesh is a WeakMap from SkinMesh to boolean, a cache that does not keep meshes alive. meshHasPixelUVs scans for any u or v outside 0 to 1, which means the exporter wrote texture pixels, and caches the answer.

## Painting one pass
Lines: 129-186
paintMeshPass takes the painter, node, bones, mesh, texture, context, pose and opacity, and returns void. It computes world matrices for the bind pose and the current pose, then skinVertices gives the deformed vertices. It projects the node position and then loops over mesh.triangles, destructuring each triple of indices.

If any vertex is missing the loop continues. With weightsOverlay set, or when there is no texture, it fills the triangle with a palette colour chosen by the dominant bone, using a double modulo so a negative index still lands in range. Otherwise it computes UV points, in pixels or scaled by the texture size, asks triangleAffine for the matrix and skips a degenerate triangle. It saves the state, clips to the triangle path, blits the whole texture with the affine transform, and restores.

```mermaid
sequenceDiagram
paintSkinnedMesh->>paintMeshPass: ghost frame first
paintMeshPass->>skinVertices: bind and current matrices
paintMeshPass->>Painter2D: clipPath and blitTransformed
paintSkinnedMesh->>paintMeshPass: live pose
```

## The paint function
Lines: 188-208
paintSkinnedMesh is the PaintFn exported for the host. It returns for an invalid position. If the rig is missing it logs once for a failed fetch or for a node with no mesh, and returns while a fetch is still running. It resolves the texture unless weightsOverlay is set, and logs when the image status is failed. Then it paints the ghost pass underneath, when a ghost and a clip exist, and last the live pass.

## The stub and how it is used
Lines: 210-219
DrawSkinnedMesh registers a copy of its props with the registry context and returns null. The host that paints it, and the code that calls paintSkinnedMesh and resolveSkinPose, are defined elsewhere in the renderer.
