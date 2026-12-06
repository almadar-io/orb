## Purpose and the skinned polyhedron
Lines: 1-143

This file draws sprites and models in a 3D canvas scene: glTF models and their fallbacks, skinned meshes and polyhedra. It is a child of canvas_scene3d, begins with use super::*, and adds methods to the Walk struct with an impl block, impl Walk<'_>. The anonymous lifetime in Walk<'_> says the struct borrows something, such as the theme, without naming it. Walk itself is defined in the walk module, which this file does not show.

skinned_polyhedron adds a mesh that bones deform. It first refuses the keys rotation, pivot and animation, because a skinned mesh is placed by its bones alone. It reads the polyhedron geometry, then the skin object: bone names, inverse bind matrices, joint indices and weights. Each list is read through iterator chains that end in collect into a Result, so the first bad entry returns an error whose path names the index. Translation columns of each 4 by 4 matrix are multiplied by the cell size, since they are authored in cells. The count of matrices must equal the count of bones.

The method builds a MeshInstance, pushes it to self.meshes, and records a PendingSkin with everything needed to pose it later. When an outline is wanted it pushes a second hull mesh and remembers its index and width. The method takes &mut self, a mutable borrow of the walker, so it can push to the lists it owns.

## Binding skins
Lines: 144-177

bind_skins runs after all drawables are walked. It uses std::mem::take to move the pending list out of self and leave an empty one, which lets the loop own each item while still borrowing self for the meshes. For each pending skin it looks up every bone name in the scope's map of draw-group world matrices, errors if a bone is not declared, and multiplies the world matrix by the inverse bind matrix. skin::skin_mesh then poses the mesh. If a hull exists, tessellate::inflate pushes the posed surface out along its normals to build the outline shell. Errors from those calls are mapped into scene errors with map_err.

```mermaid
sequenceDiagram
participant W as Walk
participant S as skin
participant T as tessellate
W->>W: take pending skins
W->>S: skin_mesh with bone matrices
S->>W: posed mesh
W->>T: inflate for hull
T->>W: outline shell
```

## Sprites, models and the fallback
Lines: 178-345

sprite picks one of three paths from the asset. With no asset or no url it calls sprite_fallback. With dimension 3d it calls model_sprite, and with none or 2d it calls flat_sprite. The destructuring let-else, let (Some(asset), Some(url)) = ... else, takes the early path when either is missing.

model_sprite refuses props that a model does not draw, so a stray atlas, frame or opacity is an error. It asks model_state for the model's load state, an enum with Loading, Failed and Ready. A match returns early with Ok for Loading, draws the fallback box for Failed, and continues with the model for Ready. It checks that every texture has settled, drops maps that failed, picks an animation clip by name, poses the model at the clock time, and scales it by the sprite size over the rest-pose size. Each posed instance is multiplied by the world matrix and given the current pick id.

model_fallback draws a red box 0.8 wide, lifted by half a cell.

## Skinned meshes in 3D
Lines: 346-456

skinned_mesh draws the 2D puppet rig on the scene plane, because the three host skips it. It reuses skinned_mesh_2d::paint with an identity to_screen closure, so the rig is posed exactly as the 2D painter poses it. The result is an Option: None means assets are still loading and nothing is drawn.

Each returned command is matched: a TexturedTriangle becomes a basic double-sided material with the texture and its uvs, converted from pixel to unit coordinates using the image size, and a Poly becomes a coloured material. Triangles with no texture area are skipped. Triangles are grouped into batches by comparing the material with the last batch, so equal materials share one mesh. Each batch becomes a MeshInstance with shadows off.

```mermaid
flowchart LR
A[2D paint] --> B[Textured triangles]
A --> C[Poly triangles]
B --> D[Batch by material]
C --> D
D --> E[MeshInstance]
```

## Skin lists, drawn items and positions
Lines: 457-572

skin_list reads a required array from the skin object. skin_rows reads per-vertex rows of up to four numbers and pads short rows with zeros, as three does, after checking the row count against the vertex count.

DrawnItem is a type alias for a position and an optional id. drawn_items walks the top-level nodes with a match on the type string: meshes, groups, sprites, shapes and text give a position and id, skinned meshes use skinned_mesh_pos, and layers contribute each of their items. Fx layers are never click targets, so they give nothing.

skinned_mesh_pos offsets a skinned mesh's position by its posed hull's local minimum. It parses the mesh, bones, clip frames and pose with from_json_value, computes bind and current matrices with skinning_2d, and uses vertex_bounds. A closure parse converts serde errors into scene errors, and skin_error does the same for SkinError. The function returns the plain position when the mesh or bones are absent.

## The polyhedron builder
Lines: 573-672

polyhedron builds a MeshData from scene vertices and faces. Scene coordinates are x, y with z up, and three uses x, z, y, so the function swaps axes and scales by the cell. That swap mirrors space, so each face is emitted in the order a, c, b to keep it facing outward. It reads at least three vertices, a non-empty faces array of three whole-number indices each below the vertex count, and rejects faces that repeat a vertex. Optional uvs must match the vertex count. It returns the mesh and an offset of minus the lowest z times the cell.

The parent walker calls these methods while it draws each drawable, and drawn_items and skin_list are used by the stage and walker code as well; those callers are defined elsewhere.
