## What this file is for
Lines: 1-31

This file is the 2D puppet-rig projection shared by native canvas hosts. A skinned mesh is a triangle mesh whose vertices follow bones, and a pose says how far each bone is rotated. The file reads a draw-skinned-mesh node, poses the mesh, and emits drawing commands: textured triangles, or flat coloured triangles for a weights overlay.

The heavy maths lives in orbital_canvas_base::skinning_2d, which this file imports under shorter names: BoneDef as Bone, SkinMesh as Mesh, plus Pose and SkinError. The Projector and ScenePos come from orbital_canvas_base::projector, and asset loading comes from orbital_canvas_paint. A cfg(test) import brings the vertex and weight types in only for tests.

SkinMeshError is an enum that derives thiserror::Error. Each variant has an error attribute holding its message, for example Position, Texture, TextureFailed with a string, Mesh, MeshFailed, InvalidMesh and Bones. The Skin variant is marked transparent and from, so a SkinError converts into it automatically with the question mark operator.

## Rig data and small helpers
Lines: 32-72

Clip holds a vector of Pose frames, and RigBundle holds an optional mesh, a list of bones, and a map of named clips. Both derive Deserialize, and serde default attributes make missing bones and clips empty.

The generic function parse has the bound T for<'de> Deserialize<'de>, a higher-ranked bound saying T can be deserialised from data of any lifetime, so the result does not borrow from the input. It calls from_json_value in orbital_core_base and maps any error to InvalidMesh.

frame_pose picks a pose from a clip by taking the frame number modulo the clip length, so animation loops, and returns None for an empty clip. hue_color builds a colour for a bone index by converting a hue to RGB with a match on the hue sector, so each bone in the overlay has its own colour.

## Emitting one pass
Lines: 73-155

SkinnedDrawable holds what stays the same across the ghost pass and the live pass: borrowed references to the mesh, bones, projector and texture name, the origin, two flags, and a to_screen function held as a borrowed dyn Fn trait object. The lifetime parameter 'a ties all those borrows together, so the struct cannot outlive what it points to.

emit_pass destructures self into its fields. It computes bind-pose world matrices with an empty Pose and current matrices with the given pose, then calls skin_vertices to move every vertex. For each triangle it looks up the three vertices and the three skinned points, turning an out-of-range index into SkinError::TriangleIndex. Each point is scaled by the projector tile width, added to the origin and passed through to_screen.

In overlay mode the dominant bone of the first vertex picks a colour and a DrawCommand::Poly is pushed with the pass opacity. Otherwise a DrawCommand::TexturedTriangle is pushed with the texture, the three points, the uv coordinates, a flag for pixel uvs and the opacity.

```mermaid
flowchart LR
A[Bind matrices] --> C[Skin vertices]
B[Pose matrices] --> C
C --> D[Project points]
D --> E[Poly or triangle]
```

## The paint function
Lines: 156-270

paint is the public entry. It returns Result of Option of Vec of DrawCommand, so there are three outcomes: an error, Ok(None) meaning assets are still loading, and Ok(Some) with commands. It reads position, asset url and weightsOverlay, and unless it is an overlay it asks asset::image_failed and asset::image_info about the texture.

A meshUrl is fetched through ensure_asset, fetch_failed and asset_bytes, and parsed as JSON. If the fetched value has a mesh or bones key it is read as a RigBundle. The mesh comes from the inline mesh prop first, then the bundle, then the fetched value itself; bones come from the node or from the bundle, and none at all is the Bones error. The clip is either authored inline or looked up by clipName in the bundle.

The live pose is the clip frame chosen by the frame prop, falling back to the authored pose. The mesh uses pixel uvs when any uv lies outside zero to one. An optional ghost, a faded earlier frame of the clip, is emitted first, then the live pass. Question marks convert SkinError into SkinMeshError through the From impl.

```mermaid
sequenceDiagram
participant H as Host
participant P as paint
participant A as asset
H->>P: node, projector, to_screen
P->>A: texture and mesh ready
A->>P: info or still loading
P->>H: commands or None
```

## Tests and how the crate uses it
Lines: 271-444

The tests build nodes with the json macro and call paint with an identity to_screen closure. They check that a ghost and a live pose give two polygons with the right opacities, that a malformed inline mesh gives InvalidMesh, that a child bone's rotation and pixel uvs reach the triangle packet, that a missing mesh gives the Mesh error, and that a bad triangle index, a vertex without weight and a bone index out of range give exact SkinError values.

The 2D canvas mapper elsewhere in the crate calls paint for each draw-skinned-mesh drawable, and native hosts share it. Only paint and SkinMeshError are public.
