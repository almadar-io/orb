## What this file is for
Lines: 1-100
This is the heart of the 3D renderer. It defines Renderer3D, which draws a Scene3D on the GPU: vertex transforms, lighting and shadows run in shaders, meshes upload once and are cached by content, and each frame renders multisampled into any target texture of the renderer's device. The other scene3d modules, environment, glow, mipmap, post and transmission, are helpers that this file drives.

The imports pull those helpers in through super paths, plus the scene model types from the base crate, the standard HashMap, the Hash and Hasher traits, and Arc. The constants OBJECT_STRIDE, MAX_POINTS and KEEP_FRAMES fix the size of one object slot, the most point lights a scene may hold, and how many frames an unused mesh or image stays cached.

Four structs are written as repr(C) with bytemuck Pod and Zeroable: FrameUniform for per-frame data such as matrices, lights and options, ObjectUniform for per-mesh data, GridUniform for the ground grid, and Vertex. Those derives let each be viewed as raw bytes and copied into GPU buffers without conversion. A group of FLAG constants are bit flags that the code ORs into one float for the shader.

## Keys, lists and the error type
Lines: 101-197
GpuMesh holds a vertex buffer, an index buffer, an index count and the frame when it was last used. PipelineKey derives Clone, Copy, PartialEq, Eq and Hash, so it can be a HashMap key; it holds the format, sample count, side, two blend flags and an optional hash of a custom surface shader. Using a struct as a key means one pipeline is built per distinct combination and then reused.

The List enum has three variants, Opaque, Transmissive and Transparent, and derives PartialOrd and Ord, so the variants compare in declaration order. Sorting by List therefore gives three's draw order for free. Draw describes one mesh's draw call, including its uniform slot, cached mesh key, depth, list and map.

Render3DError is an enum using thiserror. The Invalid variant carries a message, and the Mipmap variant is marked with the from attribute, which generates an impl From from MipmapError, so the question-mark operator converts a mipmap failure automatically. The transparent attribute forwards the message of the inner error.

Renderer3D itself is a large struct holding the device and queue in Arc pointers, shader modules, bind group layouts, pipelines in HashMaps, buffers, samplers, a shadow map, cached maps, the room environment, a Transmission, an optional PostStack, the mesh cache, the targets, a frame clock and a GlowPass. The function mesh_key hashes the raw bytes of positions, normals, uvs and indices with DefaultHasher to identify a mesh by content.

```mermaid
classDiagram
Renderer3D --> PipelineKey : caches by
Renderer3D --> GpuMesh : caches by content
Renderer3D --> Transmission : owns
Renderer3D --> PostStack : optional
Renderer3D --> GlowPass : owns
Renderer3D --> Environment : room
```

## Small helpers and the constructor
Lines: 198-480
Several small functions build descriptors. uniform_entry creates a buffer binding layout. vertex_layout returns a VertexBufferLayout with a static lifetime from the vertex_attr_array macro. unit_quad returns the square glow tiles draw on. color3 scales a color into a four-float array. surface_key hashes a shader source string. light_view_projection builds an orthographic projection for the sun, picking a different up vector when the light points straight along Y, to avoid a degenerate look-at.

Renderer3D::new compiles the lit shader and builds the frame layout, whose entries come from the Environment and Transmission layout_entries helpers at bindings 3 and 5, using array destructuring in let. It builds shadow, object and map layouts, the pipeline layouts, the shadow pipeline with no fragment stage, the grid shader from the prelude and the grid WGSL, the buffers, three samplers, the placeholder shadow and white map, the mipmap generator, the placeholder environment, the transmission target and the glow pass. It ends with a struct literal initializing every field.

## Pipelines, meshes and maps
Lines: 481-701
cached_meshes reports the size of the mesh map. The method surface creates a shader module for a custom WGSL source on first use, using the HashMap entry API with or_insert_with so each source is compiled once.

The method pipeline looks up or builds a lit pipeline for a PipelineKey. It chooses the shader and fragment entry from the key, maps Side to a cull mode with a match, and maps the transparent and additive flags to a blend state. It destructures references to fields before the closure so borrows of self do not conflict. grid_pipeline does the same for the grid and culls back faces so the grid shows only from above.

The method mesh returns the cache key for a MeshData. On a cache hit it only updates last_used. Otherwise it interleaves positions, normals and uvs into Vertex values, using Option methods get and copied with defaults for missing data, uploads vertex and index buffers, and inserts a GpuMesh. The method map returns a bind group for an image URL as a Result of Option. It returns None until the asset has loaded. It chooses one level for nearest sampling or a full chain for linear, uploads, generates mips and caches the bind group. decode_map reads asset bytes from the paint crate and decodes raster images or rasterizes SVG.

```mermaid
sequenceDiagram
participant E as encode
participant R as Renderer3D
participant C as Mesh cache
E->>R: mesh data
R->>C: lookup by content hash
C-->>R: hit or miss
R-->>E: mesh key
```

## Targets, shadows and the frame group
Lines: 702-848
ensure_targets rebuilds the multisampled color and the depth texture only when size, format or sample count change. It uses the bool method then to create the color view only when samples exceed one. shadow_view does the same for the shadow map and returns a clone of the view.

The public method render creates its own encoder, calls encode, and submits it. It is the simple entry point; encode is the one that takes an external encoder. post_stack lazily builds a PostStack for a format and returns a mutable borrow of it.

frame_group builds the bind group for a frame, taking an environment bind entry from either the built room or the placeholder. draw_mesh binds the pipeline, object slot with a dynamic offset, the map or the white default map, and the buffers, and issues an indexed draw.

## The first half of encode: frame data
Lines: 849-900
The method encode is the main function. It bumps the frame clock, reads the target size and format, clamps samples to one or four, and returns an Invalid error if the scene has more than the allowed point lights.

It decides whether post effects are on by filtering the optional settings, picks an HDR format for the lit pass when they are, and checks whether the room environment is requested. It computes the aspect ratio, the view projection, and the camera right and up vectors from rows of the view matrix. The shadow is found with and_then and filter on options, chaining Option methods instead of nested if statements.

## Filling uniforms and building draws
Lines: 901-1124
The rest of the uniform setup writes the FrameUniform: matrices, lights, an options array whose flags depend on whether effects are active, and the clock. A second linear copy of the frame is made with struct update syntax for the transmission pass, since three renders that target with no tone mapping. Both are written through the queue.

Next the object buffer is grown to the next power of two if needed. The glowing meshes are collected with filter_map, planned with glow::plan, and encoded into the atlas, with the error mapped into Render3DError through map_err.

The loop over scene meshes builds each ObjectUniform. It validates the index count, builds flag bits by OR, converts MaterialKind to a number with a match, and returns an error if a Shader material lacks its WGSL. It fills the uniform bytes into a slot, decides the draw list with matches, computes depth by projecting the mesh center, and pushes a Draw. A small pass afterward lets a glow take the depth of the shape after it so a stable sort keeps them together.

```mermaid
flowchart LR
A[Scene meshes] --> B[ObjectUniform]
A --> C[Draw list]
B --> D[Object buffer]
C --> E[Sorted order]
```

## Shadow pass, ordering and pipelines
Lines: 1125-1285
The object bind group is created, and then the shadow pass draws every shadow-casting opaque mesh into the depth-only shadow map, with the pass dropped explicitly to end it before the next encoder use. Without a shadow, a placeholder view is used.

If the environment is requested and not yet built, it is created once and kept. The draws are sorted by list and then by depth with total_cmp, which orders floats totally, front to back for opaque and transmissive and back to front for transparent. Map bind groups are fetched for every draw, with glow tiles using the atlas group.

A loop warms every pipeline that will be needed, including the transmission-format variants. Finally the grid uniform and bind groups are built, with the depth of the grid center so it can be sorted among transparent meshes.

## Transmission, the lit pass and post
Lines: 1286-1464
If any mesh transmits, the code builds a linear frame group, begins the opaque transmission pass, draws opaque meshes into it, ends it to build mips, and optionally draws double-sided back faces the same way. The result view feeds the main frame group.

Then the lit pass runs. The clear color is encoded to sRGB manually when the target is not sRGB, premultiplied by alpha, and left linear under post effects. The pass renders into the multisampled color with a resolve target, and draws the sorted list, inserting the grid at the right depth among the transparent draws.

After the pass, if effects are on, the settings are converted to the post module's Bloom and Vignette types and apply runs the post stack into the real target. At the end the code drops meshes and maps unused for more than KEEP_FRAMES frames with retain, and returns Ok. A test-only method map_levels exposes the level count of a cached map.

```mermaid
stateDiagram-v2
[*] --> Prepared : uniforms and draws
Prepared --> ShadowDone : shadow pass
ShadowDone --> TransmissionDone : opaque and back faces
TransmissionDone --> Lit : lit pass
Lit --> Post : post stack
Post --> [*]
```

## Free helpers and how the crate uses them
Lines: 1465-1597
pipeline_key builds a PipelineKey from a Draw. ADDITIVE is a constant blend state copying three's additive blending. linear_to_srgb applies the standard transfer curve after clamping. centroid averages mesh positions with fold. depth_texture creates a depth view that is sampled only for the shadow map and otherwise only an attachment, which the comment ties to WebGL2 limits. upload_rgba forwards to the crate's texture module, and map_bind_group wraps a texture and sampler in a bind group.

The last lines declare the integration_tests module under cfg(test). The scene3d module root re-exports Renderer3D and Render3DError from this file, and the crate's higher-level renderer constructs a Renderer3D to draw 3D scenes inside a packet. The base crate's model types, shaders and the paint crate's asset functions are defined elsewhere.
