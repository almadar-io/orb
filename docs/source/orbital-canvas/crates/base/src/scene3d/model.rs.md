## What this file is for
Lines: 1-32
This file is the data model of the retained 3D scene. The mappers build it and the 3D renderer draws it. Its comment fixes the conventions: world space is Y-up and right-handed, colours are linear RGB, and every mesh carries its own world transform because groups are flattened by the mapper.

Almost every type derives Serialize and Deserialize from serde, so a scene can be written to and read from JSON, along with Debug, Clone and PartialEq. Scene3D is the root struct: a camera, a clear colour, lights, a shadows flag, tone mapping, a Vec of MeshInstance, an optional Grid, an interaction record, an animated flag, an optional environment, optional post settings and a time. Fields marked serde default fall back to the Default value when missing in input, which keeps older data readable.

```mermaid
classDiagram
Scene3D --> Camera
Scene3D --> Lights
Scene3D --> MeshInstance
Scene3D --> Interaction
Scene3D --> Grid
```

## Post effects, interaction and grid
Lines: 33-110
EnvironmentKind is an enum with one variant, Room, and rename_all kebab-case makes it appear as room in JSON. PostSettings holds optional BloomSettings and VignetteSettings. Option here means the effect is simply absent.

Interaction says what a host needs to turn pointer input into scene events: whether orbit is allowed, the cell size and minimum corner so world points map back to scene cells, a list of CellId for drawables with an id, the far bounds, an optional follow start pose, the drawn positions and an editable flag. Grid describes drei's Grid, with cell and section sizes, thickness, colours and fade values, all as plain numbers and arrays.

## Camera and lights
Lines: 111-191
ToneMapping is an enum with None and Aces. Projection is an enum with data in its variants, Perspective with a field of view and Orthographic with a height, and the attribute serde tag equals kind makes the variant name a field in the JSON object. Camera holds eye, target, up, a projection and near and far planes. It is Copy, meaning it is duplicated by simple bitwise copy when passed around.

Lights has optional ambient, hemisphere and directional lights and a Vec of PointLight. DirectionalLight carries an optional ShadowSettings, so a light casts shadows only when that is set. The comment on PointLight says distance zero means unbounded and decay two is inverse-square falloff.

## Meshes and materials
Lines: 192-330
MeshInstance pairs a MeshData with a column-major sixteen-number transform and a Material, plus shadow flags, an optional id for picking and an optional glow blur. MeshData is indexed triangles in local space: positions, normals, uvs and indices.

MaterialKind is an enum of Basic, Standard, Physical, Toon, Flat holding a Flat value, and Shader. The Flat struct is a set of four booleans: nearest filtering, cutout, additive blend and billboard. ShaderBlend has a default variant marked with the default attribute. SurfaceShader holds WGSL text, two four-number uniform arrays, a since time and a blend. Side picks front, back or double sided faces.

Material gathers colour, opacity, metalness, roughness, emissive, transmission, index of refraction, flat shading, side, an optional map and an optional shader. Default is written by hand with impl Default, giving a white standard material. is_transparent returns true for opacity under one, a Flat kind, or a shader that is not opaque. It uses matches and is_some_and.

## Colour conversion and how the crate uses it
Lines: 331-343
srgb_to_linear converts one channel with the sRGB formula, a linear part below 0.04045 and a power curve above. srgb_to_linear_rgb applies it to three channels with the array map method.

The scene3d module root re-exports everything here with a glob, so other modules use these types directly. The camera, geometry, skin and view files, as well as the mappers and the renderer defined elsewhere, read and build these structs.
