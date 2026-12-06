## What this file is for
Lines: 1-50
This module generates the image-based lighting environment that the 3D renderer uses when a scene asks for the room environment. It reproduces what three.js does: the RoomEnvironment scene is rendered into a cube map and then prefiltered into a single flat texture called the CubeUV atlas, which the standard and physical materials sample as the scene environment.

The module comment is an integration recipe. Generate the environment once and keep it, bind a placeholder when the scene has none, append the IBL shader source to the lit shader, add two bind group entries at bindings 3 and 4, and add the indirect light to the lit result. The file sits inside the scene3d folder of the render crate and is declared there as the environment module.

The top of the file defines constants. FORMAT is a half-float RGBA texture format, CUBE_SIZE is 256, and ATLAS_WIDTH is computed in a const expression with an if, which Rust allows in constants because the compiler evaluates it at build time. EXTRA_LOD_SIGMA, MAX_SAMPLES, NEAR and FAR tune the blur and the camera. AXIS_DIRECTIONS is a fixed-size array of ten three-float directions built from the golden ratio, used later as blur pole axes.

## The room as static data
Lines: 51-177
Surface is a small Copy enum with two variants. Standard carries a named field saying whether the box is seen from the inside, and Emitter carries one float, the gray level of an area light. Deriving Clone and Copy lets values of this type be duplicated by simple bit copy, so they can sit in a constant.

RoomObject is a plain struct with a position, a Y rotation, a scale and a surface. ROOM is a constant array of exactly thirteen of them. The array length is part of the type, so adding or dropping an object without changing the number would not compile. The first is the big inside-out room box, six are furniture boxes, and the rest are emitter panels. LIGHT_POSITION and the three light constants record the single point light.

Three uniform structs follow: FaceUniform, ObjectUniform and BlurUniform. Each is marked repr(C) so its layout matches what the shader expects, and each derives bytemuck Pod and Zeroable. Those two marker traits are an unsafe promise, checked by the derive, that any bit pattern is valid, which lets the code view a struct as raw bytes without copying.

```mermaid
flowchart LR
A[ROOM objects] --> B[FaceUniform]
A --> C[ObjectUniform]
D[Blur ladder] --> E[BlurUniform]
B --> F[Scene pass]
C --> F
E --> G[Blur passes]
```

## The blur ladder and camera math
Lines: 178-265
The function lods mirrors three.js _createPlanes. It returns a tuple of two vectors: the face size of each level of detail and the blur sigma that reaches it. It builds both with a loop over a computed total, using a shift to get powers of two and an if chain to choose the sigma, so the first level is zero, the next ones are one over the size, and the last ones come from the EXTRA_LOD_SIGMA table. Vec::with_capacity reserves memory up front to avoid reallocation.

BlurPass is a derived Debug, Clone and PartialEq struct holding the sample count, a weight array and two floats. The function blur_pass converts a sigma into pixels, takes three sigmas as the tap count, and fills a Gaussian weight array. It then normalizes by the sum, counting each tap past the center twice because the blur is symmetric. The array method map turns the raw f64 weights into f32 ones in one expression.

blur_viewport returns a four-element array for the rectangle in the atlas that a given output level covers. face_view_proj builds the camera for one cube face from the face index. A match on the index modulo three picks the up and forward vectors, and glam combines a right-handed perspective matrix with a look-at matrix by multiplication.

## Environment and GPU helpers
Lines: 266-354
Environment is the public struct this module exports. It owns a wgpu texture, a view of it and a sampler, so dropping the Environment releases the GPU resources. The doc comment says it is bound as a filterable 2D texture with a linear clamped sampler.

The free functions uniform_layout_entry, atlas and linear_clamp are small builders for wgpu descriptors. The first describes a uniform buffer binding with a dynamic offset and a minimum size. The second creates a texture of the atlas size with caller-chosen usages. The third creates a linear sampler, using struct update syntax with Default to fill the unlisted fields.

Slots wraps one buffer holding many uniform values placed a stride apart. Slots::new is generic over a type T bound by bytemuck Pod. It reads the device's minimum uniform offset alignment, rounds the item size up to a multiple of it with div_ceil, creates the buffer, and writes each item at its slot through the queue. The method binding is generic too, returning a BindingResource whose lifetime is tied to the borrow of the Slots, and offset converts a slot index into the byte offset used as a dynamic offset.

```mermaid
classDiagram
Environment --> Slots : uses for uniforms
Slots --> BlurUniform : holds many
Slots --> FaceUniform : holds many
Environment --> ObjectUniform : draws with
```

## Generating the prefiltered atlas
Lines: 355-547
Environment::room creates a command encoder, calls encode_room, submits the encoder on the queue and returns the result. encode_room does the real work on an encoder the caller supplies. Its doc comment warns that uniforms are written through the queue, so the encoder must be submitted on that same queue.

It compiles one shader module by concatenating the shared CUBE_UV source with the local environment WGSL, which include_str embeds at compile time. It creates two atlases, the target and a ping-pong copy, then calls encode_scene to draw the room. After that it builds the list of blur steps: first the scene blur at the fixed sigma, then one per level, where each sigma is the square root of the difference of squared sigmas because Gaussian blurs add in quadrature. Each blur is split into two halves, a latitudinal one from the atlas into the ping-pong texture and a longitudinal one back.

The uniforms are produced with an iterator chain of map and collect, and the weights are packed four to a vector. A closure named group builds a bind group for an input view, capturing the device, layout, sampler and slots by reference. The final loop opens one render pass per half, with a load operation that keeps existing pixels, sets the viewport and scissor, and draws 36 vertices with no vertex buffer.

## Drawing the six faces
Lines: 548-750
The private function encode_scene renders the room into the top three by two block of the atlas. It builds a unit cuboid through the base crate, interleaves positions and normals into a vertex array, and uploads vertex and index buffers with create_buffer_init from the DeviceExt trait, imported inside the function so it only scopes there.

It then builds one FaceUniform per cube face and one ObjectUniform per room object. The model matrix comes from scale, rotation and translation, and the normal matrix is the inverse transpose of it. The match on Surface turns the enum into the four params floats the shader reads, which shows how an enum becomes plain data for the GPU.

Two bind group layouts, one for faces and one for objects, feed a pipeline with a depth buffer and no culling, as the comment explains. The vertex attribute list is made by the vertex_attr_array macro in a const. The pass clears color and depth, then loops over six faces setting a viewport and a dynamic offset for each, and inside it loops over every room object with its own dynamic offset and one indexed draw.

```mermaid
sequenceDiagram
participant R as encode_room
participant S as encode_scene
participant P as Blur passes
R->>S: draw six faces
S-->>R: atlas filled
R->>P: half blurs per level
P-->>R: prefiltered atlas
```

## Placeholder, bindings and the crate
Lines: 751-813
The function placeholder makes a one-texel texture of the same format so the shared bind group layout stays valid when a scene has no environment. Its comment says the shader must not sample it, so the lit shader is told through a frame flag whether an environment is bound.

layout_entries and bind_entries are an associated function and a method that return two-element arrays, one entry for the texture at the given first binding and one for the sampler at the next. Returning fixed arrays instead of vectors avoids allocation and fixes the count in the type. bind_entries borrows self, and its return type carries a lifetime that ties the entries to that borrow.

The last lines declare a tests module under cfg(test), which lives in a sibling file. The renderer in the render module is the user of this file: it calls room or encode_room once, placeholder otherwise, and uses the two entry helpers to build its frame bind group. The WGSL snippets and the shared shader constants come from the base crate and from files outside this one.
