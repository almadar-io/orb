## What this file is for
Lines: 1-67
This file is the walk over the drawables of a 3D canvas. It is a child module of canvas_scene3d, and its single use line pulls in everything the parent module imports, such as Value, HashMap, DMat4, DVec3, Fields and the error helpers. Every item is declared pub(super), a visibility that makes it usable by the parent module and its other children but invisible outside canvas_scene3d. Nothing here is part of the crate's public surface.

Two small structs set the stage. Placement is a Copy value holding a cell size and two offsets. It is derived Debug, Clone and Copy, so passing it by value down a recursion costs nothing and never moves ownership away from the caller. Its world method projects a scene position into world space: scene x and y scale by the cell onto world X and Z, while scene z becomes world Y unscaled. The offset method projects an animation offset the same way but scales all three axes. The inner method returns a Placement with zero offsets, because inside a group positions are relative.

The Walk struct holds the state of one traversal. It carries a lifetime parameter, shown as 'a, because it borrows the SceneTheme instead of owning it; the borrow checker guarantees the theme outlives the walk. The other fields collect output meshes, track the id of the innermost enclosing drawable for picking, hold the optional canvas clock and wall clock, record whether the scene is animated, and keep a stack of bone scopes, each a HashMap from bone name to a double precision matrix. PendingSkin records everything needed to bind a skinned mesh later, once every bone in the tree is known.

```mermaid
flowchart LR
A[Placement] --> B[Walk]
C[PendingSkin] --> B
B --> D[MeshInstance]
```

## The allowed key lists
Lines: 68-162
Five pub(super) constants are slices of string slices with a static lifetime: SPRITE_KEYS, SKINNED_MESH_KEYS, MESH_KEYS, GROUP_KEYS and MATERIAL_KEYS. Each names every prop its node type may carry. A const of reference type lives in read-only memory for the whole program, so no allocation happens. These lists are the strict contract: a function called check_keys, defined elsewhere in the parent module, compares a node against one and rejects anything undeclared, which is what makes the error messages in the test module say not a declared prop.

## The animation method and dispatch
Lines: 164-215
The impl block is for Walk with an anonymous lifetime. The animation method takes the node fields and a path string and returns a Result holding an Option of a pair: the parsed Animation and, when a clock exists, its AnimatedState. It uses let else to return early when no animation prop is present, parses with Animation::parse, converts the parse error with map_err, and marks the whole walk as animated. Option::map applies animation::sample only when elapsed_ms is Some.

The drawable method is the dispatcher. It requires the node to be an object, reads its type string, and saves the current pick id so it can restore it afterward. A match on the type string routes to mesh, group, sprite, skinned_mesh, shape, text, layer or fx_layer, and the three layer types share one method called with a different item type name. An unknown type becomes an error built with the bad helper. Because the result is stored in a variable before the pick id is restored, the cleanup runs on both the success and error path without needing a guard type.

```mermaid
flowchart LR
A[drawable] -->|draw-mesh| B[mesh]
A -->|draw-group| C[group]
A -->|draw-sprite| D[sprite]
A --> E[6 more kinds]
```

## The group method
Lines: 217-310
A group first checks its keys, refuses the not yet supported clip prop, and reads the optional skeleton and bone props. The match on the bone string shows a guard against an empty name. The group computes its world position through the placement, reads scale and either rotate or rotation, and refuses to have both. Option::map followed by transpose turns an Option of a Result into a Result of an Option, so the question mark operator can be applied.

If the group has an animation, a loop over MATERIAL_TRACKS rejects any track that would change material, since a group only animates its transform. The sampled state supplies an offset, a rotation delta and a scale factor. The final matrix multiplies the parent matrix, a translation, an Euler rotation and a uniform scale, so transforms compose by matrix multiplication in the right order. Opacity multiplies down the tree.

Next it handles skeleton scopes. A skeleton group pushes a new HashMap on the scopes vector and makes it the current scope. A bone group inserts its matrix by name, and insert returning Some means the name was already taken, which becomes an error. Each child is walked with a recursive call to drawable using the new matrix and the inner placement, and the scope is restored at the end. The slice from drawable_nodes is iterated with enumerate to build indexed paths such as items[2].

## The mesh method: validation and geometry
Lines: 312-451
The mesh method defaults the shape to box and chooses the list of dimension props that shape accepts with a match returning a slice. It then loops over every dimension key and fails if one is present that the shape does not take, and it rejects skin on anything but a polyhedron. A polyhedron with a skin is handed to skinned_polyhedron, defined elsewhere.

A closure named dim reads an optional number with a default, capturing the fields and path by reference. Another closure named geo converts the geometry module's error into a scene error with the shape name. The big match then builds MeshData for box, sphere, capsule, cylinder, cone, torus, plane and circle, and returns a tuple of the mesh, a vertical lift that rests the shape on the ground, and an optional representative size used to scale the outline. A polyhedron has no size, so it falls to the wildcard arm and calls polyhedron. A pivot prop of bottom or center then chooses whether the lift applies.

## The mesh method: transform, material and outline
Lines: 452-569
Rotation comes from the authored Euler triple plus the animation state, and planes and circles get a ground rotation of minus a quarter turn so they lie flat, using the matches macro. The scale and offset from the animation apply to an outer group matrix that also carries the lift, and the final transform is that group matrix times the oriented rotation.

Opacity combines the animation track, node opacity, material opacity and group opacity, with a separate still value for the outline. The material function builds a Material, and a shader material flips the animated flag with the compound assignment operator. Emissive and emissiveIntensity tracks are checked against the material kind and refused where the three host would ignore them. Sampled color values then overwrite the material.

The outline hull is chosen with a match on a tuple of an Option of the outline and an Option of the size: a scaled copy for sized shapes, a plain copy for zero size, and an inflated shell from tessellate::inflate for a polyhedron. Finally the mesh instance is pushed with a transform converted to a single precision array, shadow flags, the current pick id and no glow, and the outline instance follows it.

The rest of the crate uses this file through the parent canvas_scene3d module, whose public functions create a Walk, call drawable on each top-level node, bind pending skins, and return the collected meshes.
