## What this file is for
Lines: 1-95

This file loads GLB models and poses them, mirroring how three.js draws them through its GLTFLoader, SkeletonUtils clone and AnimationMixer. It makes meshes per primitive under their node transforms, standard materials, skins with normalized weights, and one named clip played on a repeating loop after a 0.15 second fade in from the rest pose. Anything three would draw that this module does not is a typed error that names it, never a silent drop. It is the gltf module under scene3d in the paint crate, and it pulls math types from glam and model, material and skin types from the base crate.

FADE_IN_SECONDS is a public const. GltfError is an enum with two variants and derives thiserror::Error. Each variant has an error attribute that gives its message, and the attribute uses the field names inside braces. Invalid holds a string, and Unsupported is a struct-like variant with a field name and a reason. The helper unsupported takes two arguments bounded by impl Into of String, so callers may pass a str or a String and the function converts them once.

Trs is a Copy struct of translation, rotation and scale, with a matrix method using glam's from_scale_rotation_translation. Node holds a rest Trs, child indices, an optional mesh and an optional skin, all by index into vectors rather than by reference, so no lifetimes are needed. Influences stores joints and weights per vertex, Primitive pairs a mesh, a material and optional influences, and SkinDef holds joint indices and inverse bind matrices.

Property and Interpolation are small Copy enums for what a track animates and how it blends. Channel is a public struct holding the node, the property, the interpolation, key times and a flat vector of values. The glTF layout puts three values per key for cubic splines: an in tangent, a value and an out tangent.

```mermaid
classDiagram
GltfError <|-- Invalid
GltfError <|-- Unsupported
Channel --> Property : animates
```

## Sampling keyframes
Lines: 97-211

Channel has a private stride method, four floats for rotation and three otherwise. value returns the key's slice as a vector and skips the in tangent for cubic splines. sample takes a time and returns the interpolated floats. Before the first key and from the last key on, the end values hold. Otherwise partition_point does a binary search for the key interval. Step returns the earlier key. Linear blends numbers by weight, or calls slerp_flat for rotation. Cubic spline uses the Hermite basis from three.js, reads tangents scaled by the key gap, and normalizes a rotation result with Vec4.

slerp_flat is a public function that ports the three.js routine. It returns an end value for t of zero or one, widens to f64 with the array map method, finds the shortest direction by the sign of the dot product, and normalizes at the end. Mapping through f64 keeps accuracy in the trig.

```mermaid
flowchart LR
A[Channel] --> B[sample]
B --> C[Step]
B --> D[Linear slerp]
B --> E[Cubic spline]
```

## Clip, model and URL helpers
Lines: 213-285

Clip holds a name, a duration and channels. Its time method wraps elapsed seconds into the clip duration as the mixer's loop mode does, using floor. EmbeddedImage holds a key, bytes behind an Arc of a byte slice, and a mime type, so copies share one buffer. Model is the public struct: nodes, roots, meshes and skins stay private, while clips and images are public, and rest_bounds is cached.

asset_root finds a 3d segment in a URL with find and string slicing, else uses the directory through rfind. resolve_url ports three's resolve function, with closures lower and is_http that borrow nothing. It keeps absolute, protocol relative, data and blob URLs as they are and joins others onto a base. String slicing by byte index is safe here because the search finds ASCII boundaries.

## Parsing a GLB
Lines: 287-539

Model::from_glb takes bytes and a URL and returns Result of Model or GltfError. It parses with the gltf crate and uses map_err to turn that crate's error into Invalid. Any extension in use, any external buffer and a missing binary chunk are rejected early with a named error. A closure named data answers buffer reads from the blob, and it is declared with move so it owns the blob reference.

The default scene or the first scene supplies the roots, using or_else and ok_or_else. Nodes are built from decomposed transforms. A pass collects skinned mesh indices into a HashSet and rejects a node that draws a skinned mesh without a skin. Images are collected next. An embedded image is sliced from the blob with a bounds checked get, copied into an EmbeddedImage and given a key made from the URL and an index, and a URI image is resolved with resolve_url. Meshes call read_primitive. Skins read inverse bind matrices and check their count against the joints.

Animations are the longest part. Each channel maps its property and interpolation with match, and morph weights and duplicate tracks are unsupported errors. Inputs and outputs are read through iterator adapters that flatten vector values, and the key counts are validated. A clip's duration is the largest last time, folded with f32::max. Finally the model is built, every skin joint is checked to be inside the scene, and the rest bounds are computed.

```mermaid
flowchart LR
A[GLB bytes] --> B[Nodes]
B --> C[Images]
C --> D[Meshes and skins]
D --> E[Clips]
E --> F[Model]
```

## Posing the model
Lines: 541-731

register_images stores embedded images in the asset cache through crate::asset. clip_index finds a clip by exact name, then by lowercase match with or_else. map_urls collects the distinct texture names. rest_bounds returns the cached box.

animated_pose starts from the rest pose and, with a clip, computes the fade weight as elapsed divided by FADE_IN_SECONDS, clamped to the range zero to one. For each channel it samples at the looped time and blends with the rest value: rotations by slerp_flat and translations or scales by linear mix. The let-else syntax returns early when no clip applies.

world walks the node tree with an explicit stack of node and parent matrix pairs and multiplies parent by local matrix, giving a vector of Option matrices where None means not in the scene. instances walks the same order and builds a MeshInstance for each primitive. For a skinned node it computes bone matrices from the joint world matrices with the skin helper and skins the mesh with skin_mesh, mapping errors to unsupported. bounds transforms the eight corners of each mesh box and unions them with min and max. The public pose method joins animated_pose, world and instances.

## Reading primitives and materials
Lines: 733-900

read_primitive reads one primitive. It rejects morph targets and vertex colors, then builds a reader over the blob. Positions are required, normals and uvs optional with unwrap_or_default, and indices come from the file or a counting range. The mode match converts triangle strips and fans to plain triangles, flipping every other strip triangle to keep winding, and any other mode is unsupported. Index validity is checked. A skinned primitive must have joints and weights, which are normalized with a base crate helper. Flat shading is set when normals are missing.

read_material ports the three.js material loader. Textures it does not draw are named as errors through a closure, alpha mask and blend are rejected, and a base color texture must use texture coordinate zero, repeat wrapping and linear filters, checked with comparisons and an or-pattern with a binding. The result is a standard Material with color, metalness, roughness, emissive, side and map.

## Load state and cache
Lines: 946-992

ModelState is an enum of Loading, Failed with a message, and Ready with an Arc of Model. Parsed is a type alias for a Result of Arc of Model. MODELS is a static OnceLock around a RwLock of a HashMap, a process wide cache that allows many readers and one writer.

model_state takes a URL and returns Result of ModelState or GltfError. It reads the cache first, then asks the asset module to ensure the fetch, reports a failed fetch as Failed, returns Loading while no bytes exist, and otherwise parses once, registers images, stores the parsed result and returns its state. state_of keeps a broken file as a Failed state and passes the unsupported error up to the caller, so an undrawn feature is not mistaken for a broken file. expect on a poisoned lock panics with a message.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Ready : bytes parse
Loading --> Failed : fetch or parse fails
```

## Test fixtures
Lines: 994-1105

The fixtures module is compiled for tests or the test-support feature, which other crates enable to map 3D scenes. It builds GLB bytes in memory. f32s writes little endian floats, pad aligns to four bytes, and glb writes the 12 byte header, a JSON chunk padded with spaces and a binary chunk padded with zeros. png makes a one pixel image. rig builds a triangle skinned to two joints, a Walk clip that turns joint 1 a quarter turn over one second, and an embedded texture, with the material replaceable, and rig_material supplies a default one. The json macro builds the document.

## How the crate uses it
Lines: 1107-1108

The file ends by declaring the tests module, which lives in a sibling tests file. Rendering code elsewhere in the paint crate and in crates that map 3D scenes calls model_state to get a Model, then calls pose each frame with a clip and elapsed time. Those callers are defined elsewhere.
