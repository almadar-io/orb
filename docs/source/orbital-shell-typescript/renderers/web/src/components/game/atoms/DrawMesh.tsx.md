## What this file is for
Lines: 1-30
This file declares draw-mesh, the volumetric 3D drawable atom. One descriptor, grounded in the core ScenePos type, is drawn by the 3D scene of orbital-canvas. The header lists the shapes, the material kinds, an optional toon outline and keyframe animation, and says low-poly is a knob (few segments plus flat shading) and not a different geometry.

The 2D painter skips the atom with a one-time warning. The React component renders null and exists so the pattern pipeline registers a pattern.

Three string literal union types come first: MeshShapeKind, MeshMaterialKind, MeshMaterialBlend and MeshMaterialSide. A union of literals is TypeScript's way of an enum with no runtime object.

```mermaid
flowchart LR
A[MeshMaterial] --> B[DrawMeshProps]
C[DrawMeshSkin] --> B
D[DrawMeshAnimation] --> B
E[MeshOutline] --> B
B --> F[DrawMesh]
```

## Material and outline
Lines: 32-81
MeshMaterial describes the surface. Every field is optional. The comment says standard and physical are lit physically based kinds, physical adds transmission and ior for glass, toon is cel-banded, basic is unlit and shader is coloured by the program's own WGSL.

Fields cover colour, metalness, roughness, emissive colour and strength, opacity, transmission, ior, flatShading, side, an albedo map and, for shader only, the wgsl source, uniforms and blend mode. The wgsl comment spells out the contract: a function shade taking a Pixel and returning a vec4 of f32. MeshShaderUniforms holds two optional number arrays, a and b.

MeshOutline is the inverted-hull outline, a back-face shell of the same geometry scaled out by a width, with an optional colour.

## Keyframes and animation
Lines: 83-117
DrawMeshKeyframe has an at position from 0 to 1 and optional tracks: offsets in cells, rotations in radians, scale, opacity, emissiveIntensity, and two colours. Transform tracks are deltas from the base props and material tracks override.

DrawMeshAnimation has durationMs, an optional startMs on the paint clock, a loop flag whose default is true, and a keyframes array. The comment says numeric tracks interpolate, colour tracks hold the previous value, and a 3D mesh rejects startMs.

## Skin and the mesh props
Lines: 119-177
DrawMeshSkin is plain data for smooth skinning: bone names, one 16-float inverse bind matrix per bone, per-vertex bone indices up to four, and matching weights that sum to one.

DrawMeshProps extends DrawableBase with the literal type draw-mesh and a required shape. The size fields are width, height, depth, radius, radiusTop, radiusBottom, tube and segments, each with the default named in its comment. The polyhedron fields are vertices, faces, uvs and skin, and are only used for the polyhedron shape. The rest are rotation, pivot, material, outline, castShadow, receiveShadow, animation and opacity. Nested arrays such as number[][] stand for lists of triples or pairs, since the type does not fix the inner length.

## Geometry helpers
Lines: 179-200
MESH_SEGMENTS_DEFAULT is the constant 24. polyhedronBounds takes an optional array of vertices and returns an object with min and max triples, or null. It returns null for fewer than three vertices, any vertex shorter than three numbers or any non-finite coordinate. Otherwise it starts min at infinity and max at negative infinity and tightens them over each axis in a loop. The return type is a union with null, so callers must check.

clampSegments uses the nullish operator for the default, rounds it, and clamps to the range 3 to 64 with Math.min and Math.max.

## Evaluating an animation
Lines: 202-284
MeshAnimationState is the resolved per-frame view: offset, rotate, scale and optional opacity, emissiveIntensity, color and emissive. The comment says the 3D backend applies it by mutating refs, so no React re-render happens per frame.

isAnimatedMesh checks for a positive duration and at least one keyframe. lerp is a one-line arrow function. NUMERIC_TRACKS is an array declared as const, which gives a readonly tuple of literal names, so the type of an element is the union of those names.

applyMeshAnimation is pure. It returns null when nothing is playable. It copies and sorts the frames by at, then computes a cycle number from time divided by duration. For a looping animation the position t is the fractional part, and for a non-looping one it is capped at 1.

The inner generic function trackValue takes a key K constrained to keyof DrawMeshKeyframe. It filters the frames that define the track, finds the last one at or before t as prev and the first after it as next, and returns the first defined value before any keyframe, the last value after the end, or a linear interpolation when both values are numbers. Colours return the earlier value. The numeric results are gathered in a Partial Record and turned into the state with defaults of zero for deltas and one for scale.

```mermaid
sequenceDiagram
Host3D->>applyMeshAnimation: node and timeMs
applyMeshAnimation->>applyMeshAnimation: sort keyframes and find t
applyMeshAnimation-->>Host3D: MeshAnimationState or null
```

## The stub and how it is used
Lines: 286-295
DrawMesh reads DrawableRegistryContext and, if a host provides a register function, passes it a copy of the props with type draw-mesh. It then returns null. The default export repeats it.

Which painters call applyMeshAnimation, clampSegments and polyhedronBounds is defined elsewhere. The 3D scene in orbital-canvas is named in the header as the consumer, and the 2D painter is said to skip the node.
