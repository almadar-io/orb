## What this test file is for
Lines: 1-50
This file is the unit test module of the canvas_scene3d module in the map crate of orbital-canvas. It is pulled in from the parent module, which is why it starts with use super::star: a child test module can see every item of its parent, private ones included, and the glob import brings them all into scope. The parent turns a JSON canvas node into a Scene3D value, the data a renderer draws, and these tests pin that conversion down.

The top of the file is a small toolkit. TOL is a float tolerance constant. The close function compares two three-float arrays component by component and panics with a formatted message if any pair differs by more than TOL, because comparing floats with equality is brittle. The scene function builds a canvas JSON object with the 3d mode and no grid, copies the caller's props into it, and calls scene_from_canvas_node with a fixed 800 by 600 size. It takes a serde_json Value and returns a Result whose error type is CanvasSceneError. The scene_at function is the same but goes through scene_from_canvas_node_at with a default SceneTheme and an elapsed time in milliseconds.

The message helper unwraps the failure side: it matches on the Err variant Unsupported3DContract and returns its string, and panics with the Debug form of anything else. That is a pattern match with a catch-all arm used as an assertion. Nearly every control test below goes through it so that error text is checked by name.

```mermaid
flowchart LR
A[close] --> D[tests]
B[scene] --> D
C[scene_at] --> D
E[message] --> D
```

## Camera framing and orbit limits
Lines: 50-122
The first tests cover the camera. A for loop over an array of tuples pairs each mode name with the eye position expected for two meshes placed at the origin and at six, two. The helper two_meshes_camera builds that scene and returns just the camera field. The test asserts the eye, the target, the up vector, a perspective projection with a 45 degree field of view, and the near and far planes. It compares an enum with assert_eq, which needs the PartialEq and Debug traits to be derived on Projection.

The follow, chase, tracked and orbited cases check that extra props such as fov, target, zoom and azimuth change the framing. A second test checks that the polar angle is capped when elevation is zero and that the distance is capped when zoom is large. A third test shows that pixelsPerUnit divides authored positions into world units before framing, so a mesh at 320 and 64 lands at ten and two on the ground plane.

## Meshes, groups and lighting defaults
Lines: 124-230
The polyhedron test shows the coordinate convention: scene x, y, z become world x, z, y, and the face winding is reversed so normals point up. The groups test nests two draw-group nodes with rotation, scale and opacity and checks that transforms compose as matrices and that opacities multiply, giving a combined opacity of 0.1, which makes the material transparent. The transform is a flat array of sixteen floats in column order, so indices twelve to fourteen are the translation.

The lighting test builds an empty scene and asserts the whole default rig: an AmbientLight, a DirectionalLight with ShadowSettings, and a HemisphereLight whose colors come through srgb_to_linear. Struct values are compared whole, which works because the structs derive PartialEq, and the closure named channel converts a byte to linear color. A second scene with shadows false shows the Option on the shadow becoming None.

## Materials, strictness and shader materials
Lines: 231-480
The material test sets every field and compares against a full Material struct literal, then checks that a bare mesh gets the defaults. The ground-shape test checks that a plane lies flat. The control test shows the contract's strict side: unknown props, props not yet drawn and props ignored by a material kind each fail with a message that names the path, such as the drawables index and the field. Tests named control are negative checks that prove the neighbouring positive test is not passing by accident.

Shader materials come next. A helper builds a plane mesh carrying a WGSL source in a constant named SHADE. The tests check that the material becomes MaterialKind Shader holding a SurfaceShader with its two four-float uniform vectors and a ShaderBlend, that the scene is marked animated, and that the since field is the number of seconds from an anchor to the frame epoch. Bad WGSL, a missing source, a short vector, an unknown blend and an anchor on the wrong kind are all refused. The Option on the epoch parameter selects between two entry points with a match.

```mermaid
sequenceDiagram
participant T as test
participant S as scene
participant C as canvas_scene3d
T->>S: props as json
S->>C: scene_from_canvas_node
C->>T: Scene3D or error
```

## Gestures, animation tracks and rigs
Lines: 481-720
A gesture map is an input prop: the test formats two scenes with the Debug trait and compares the strings, proving the prop changes nothing drawn, while a misspelled prop name is still refused. Then the animation tests use a pulsing_box helper and a pulse keyframe list. At half the duration the mesh offset, scale, opacity and emissive color are halfway between the two keyframes, at one and a half durations the scene equals the first loop, and a rotation track adds to the authored rotation. A group animation carries its children. With no animation or no clock the scene equals the unanimated one. Tracks that the three.js host ignores, such as opacity on a group, are errors, so the two hosts never silently differ.

Skinning is tested with rig_group, which builds a skeleton scope of named bone groups and a polyhedron with a skin of bones, inverse bind matrices, indices and weights. The test checks that vertices follow the bone transform and that bone names resolve only inside their own skeleton scope. The let else and slice patterns elsewhere in the file are used to destructure results.

## 3D models, skinned meshes and the image helpers
Lines: 705-863
A 3D sprite points at a glTF binary file. The helper register_model hands bytes to orbital_canvas_paint::asset::register_asset, which is defined in the paint crate and acts as a process-wide cache keyed by url. The test then checks the rest pose, the sprite width as scale, the texture key with an image fragment, the animation clip at five hundred milliseconds, a rotation in degrees, and that an unknown clip leaves the model at rest. Fixtures come from the paint crate. A broken model draws a red error box, an unsupported alpha mode is refused by name, and a bad dimension string is rejected.

The skinned 2D rig test checks that a bone pose of ninety degrees turns the mesh on the scene plane and that the material is a double-sided basic one. Then a block of helpers begins: flat extracts the Flat payload from a MaterialKind and panics otherwise, origin reads the translation, png encodes a solid color image with the image crate into a Vec of bytes, register_png caches it, and shape_scene wraps one draw-shape node in a scene.

## Shapes, shadows and strokes
Lines: 864-1058
The shape tests treat a shadow as a glow. A rect with fill, stroke and shadow yields three meshes bound by a slice pattern with let else: glow, body and edge. The glow carries a sigma of half the blur, the same index count as body and edge together, the same transform, and no id so it is never picked. Control cases show that a zero blur or a fully transparent color adds no glow and a negative blur is an error.

The next tests loop over cell, rect, ellipse, poly and path shapes and check vertex counts, the unlit Flat material, double sided faces, no shadow casting, and a lift of 0.02 above the ground. A stroke-only ellipse becomes a ring between two radii, and a filled and stroked rect adds a second mesh for the band. Offset, rotate and a keyframe animation move a shape on the ground, and a color track holds until the next key. The control test lists props with no 3D meaning, each failing with its path prefix, while the lighter blend mode maps to an additive flag.

```mermaid
flowchart LR
A[shape node] --> B[glow]
A --> C[body]
A --> D[edge]
```

## Labels, sprites, layers and outlines
Lines: 1060-1316
A draw-text node becomes a billboard quad lifted above its position, with its text rasterized into the asset cache; empty text draws nothing, left alignment shifts the quad, and an unsupported font is refused. A draw-sprite is a nearest-filtered cut-out decal on the ground by default and a billboard when anchored to the ground, with a frame rectangle and flipX changing the uv range. A failed image draws a red placeholder and a sprite with no asset draws a fallback box of twenty-four vertices.

Layer tests show that draw-shape-layer and draw-text-layer draw each item as its own atom, keep ids for picking, frame the camera, and reject an item of the wrong type. The fx layer test calls scene_from_canvas_node_at_epoch so particles expand on the page clock. Outline tests show a back-face hull scaled up by the outline width, a pushed-out shell for a polyhedron, a theme value from SceneTheme, and a skinned outline that follows the posed normals. Each uses struct update syntax with the dots default to set one field.

The tests here exercise only the public conversion functions of the parent module, so nothing else in the crate depends on this file. It is compiled only for cargo test, and it is the executable specification of how a canvas node maps to Scene3D.
