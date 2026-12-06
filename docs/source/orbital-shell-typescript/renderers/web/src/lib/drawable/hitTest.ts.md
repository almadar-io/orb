## What this file is for
Lines: 1-41
This file is the shared hit-test walk used by both canvas hosts, 2D and 3D, to turn a pointer or raycast at a scene cell into a per-entity id. The header describes the plan: collect each drawn descriptor's position and optional id, build an index from the cell text to the id where later descriptors win, then resolve a pointer first against painted sprite rects and then against the floor-cell index. With no id, the host emits only the coordinate for a tile click.

Imports are mostly types, plus isValidScenePos and spriteRect from the contract file, resolveSkinPose from the skinned mesh atom, and skinning helpers. DrawnItem is the record for one drawn descriptor: a position, an optional id, and optional anchor, width, height and rotation, so the test can use the painted rectangle and not just a one-tile box.

## Turning shapes and meshes into items
Lines: 42-77
shapeDrawnItem returns only position and id unless the shape kind is rect, which has width and height and feeds the same rect derivation as a sprite. Other kinds keep the floor-cell hit.

skinnedMeshDrawnItem handles a draw-skinned-mesh. Its extent is the bounding box of the posed vertices, so it computes bind and current world matrices from the bones, skins the vertices, takes the bounds, and offsets the position by the minimum corner with the size equal to the span. If the mesh or bounds are missing it falls back to a plain floor cell. The spread of the position object copies it without mutation.

## Collecting and indexing
Lines: 78-127
collectDrawnItems loops over the descriptors and switches on the type tag, a discriminated union, so inside each case TypeScript knows the exact node type and its fields. Atoms add one item; layer types loop over their items. Effects layers add nothing, with a comment that transient effects are never click targets. buildHitIndex turns the items into a Map from a coordinate string to an id, setting later entries over earlier ones.

```mermaid
flowchart LR
A[DrawableNode list] --> B[collectDrawnItems]
B --> C[DrawnItem list]
C --> D[buildHitIndex]
C --> E[hitTestSprites]
```

## Preview repaint
Lines: 128-151
withPreviewPosition clones the node list with one position replaced, for the live drag preview in edit mode, and does not touch the painter API. It maps over the list, handles layers by mapping their items, recurses into groups, and swaps the position of a node whose id matches, checking with the in operator that it has one. The cast on the layer case is an unchecked claim that the result is still a DrawableNode.

## Pointer resolution
Lines: 152-188
hitTestSprites walks the items from the last to the first, so the topmost painted item wins, and skips items without ids. For each it computes the painted rectangle with spriteRect, inverse-rotates the point about the rectangle center when the item has a rotation, and returns the id if the point is inside. If none match it returns undefined, and the caller falls back to the floor-cell index. rotatePoint is the private helper that applies the cosine and sine rotation about a center.

```mermaid
sequenceDiagram
participant H as Host
participant T as hitTestSprites
participant S as spriteRect
H->>T: items and point
T->>S: painted rect
S->>T: SpriteRect
T->>H: id or undefined
```

Both canvas hosts, defined elsewhere in the drawable folder, call these functions.
