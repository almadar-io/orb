## What this file is for
Lines: 1-15

This file reads a drawable's 3D material and its animated colours for the canvas_scene3d module. It starts with use super::*, so it shares the parent's imports, and it uses the field readers from the sibling fields file: check_keys, opt_str, opt_number, opt_rgb, join and bad.

anchor_since computes how many seconds have passed since a material's anchor, an epoch time in milliseconds. It uses let-else to return zero when there is no anchor, then map_or on the frame's epoch. The subtraction happens in f64 and is narrowed to f32 only at the end, which keeps precision with large epoch values.

## Choosing the kind and the allowed keys
Lines: 16-100

material takes an optional field map, a path, an opacity, a SceneTheme and an optional epoch, and returns a Material or an error. It starts with an empty map as the default, and a reference to it stands in when none was given. First it checks every key against MATERIAL_KEYS, a list defined elsewhere.

The kind is read with a match over optional string patterns: none or standard gives Standard, and physical, toon, basic and shader give the other kinds. Anything else is an error naming the allowed values.

Then a second match on the kind picks the list of keys that kind actually draws, as a slice of string slices. The match is exhaustive over MaterialKind, with an or-pattern for Physical and the Flat variant. The loop that follows rejects any non-null key not in that list, with a message that the three host ignores it. This is a strict contract: an authored value that would do nothing is an error instead of being dropped quietly.

```mermaid
flowchart LR
A[Read kind] --> B[Pick drawn keys]
B --> C[Reject extra keys]
C --> D[Read fields]
D --> E[Material]
```

## Emissive, side and map
Lines: 101-124

emissive and emissiveIntensity are read with opt_rgb and opt_number. An intensity with no emissive colour is an error, since it would have no effect. side is a match from front, back or double to the Side enum, defaulting to front. map is an optional texture URL, and an empty string is an error. Each branch uses early return with the bad helper.

## Shader materials
Lines: 125-174

When the kind is Shader, the code reads wgsl and requires non-empty text. It validates the code with check_surface from orbital_canvas_base::shaders and maps any error through bad. It then reads the uniforms object, which may only have the keys a and b.

The closure vector reads one of those keys as exactly four numbers. It collects an iterator of Option values into an Option of Vec, and the match on as_deref with a slice pattern, Some(&[x, y, z, w]), succeeds only for exactly four elements. The blend mode is a match to the ShaderBlend enum. The results go into a SurfaceShader, with the time since the anchor. For other kinds the shader is None. An if expression is used as a value here, so the whole branch produces an Option.

```mermaid
sequenceDiagram
participant M as material
participant B as shaders
M->>M: read wgsl text
M->>B: check_surface
B->>M: ok or error
M->>M: read uniforms and blend
```

## Final assembly and helpers
Lines: 175-225

The material is built for physically based kinds when pbr is true. Metalness, roughness and flat shading use the theme's values as defaults only for those kinds, and the defaults of Material for the others. Other fields have fixed fallbacks such as one point five for ior. The whole value is returned in Ok(Material { .. }).

animated_colors checks that every keyframe colour of an animation parses like a static colour, so a bad one is refused whatever the clock reads. animation_error converts an AnimationError into a scene error. kind_name returns a static string for each MaterialKind through an exhaustive match.

The other files of canvas_scene3d call material for each drawable and animated_colors for animations. MATERIAL_KEYS, Animation and SceneTheme are defined elsewhere.
