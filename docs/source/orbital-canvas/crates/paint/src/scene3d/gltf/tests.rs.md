## What this file is for
Lines: 1-12

This is the unit test file for the glTF loader in the scene3d module. It is a child module of gltf, so use super::star brings the loader's items, such as Model, Channel, Clip, Property, Interpolation and GltfError, into scope. It also imports a sibling fixtures module for helpers like rig and rig_material, and the json macro from serde_json for building small JSON values. The close helper compares two three-float arrays within a tolerance of 0.0001 and panics with a debug print when they differ.

The definitions of Model and the fixtures live elsewhere, so this lesson describes only how the tests use them.

## Loading a model and posing it
Lines: 11-80

The first test loads a binary glTF built by the rig fixture with Model::from_glb, which takes bytes and a source URL and returns a Result. It checks the clip list, that clip_index finds Walk by exact and case-insensitive name and returns an Option that is None for an unknown name, and that an embedded image gets a key built from the URL plus a gltf-image suffix. Then pose with no clip gives the rest pose, whose material color, metalness, roughness, opacity and map are asserted.

The next test plays the clip at half a second and checks that vertex positions follow the skin: a vertex relative to joint 1 turns by 45 degrees, and a time of 1.5 seconds loops back to the same pose. A third test checks that the clip fades in from the rest pose, with a weight of a third at 0.05 seconds. Passing None as the clip is the control.

```mermaid
flowchart LR
A[rig fixture] --> B[from_glb]
B --> C[Model]
C --> D[pose]
```

## URLs and interpolation
Lines: 82-168

urls_resolve_like_three checks asset_root and resolve_url, which follow the same rules as the three.js loader: a root is the URL up to the folder, a leading slash goes to the host root, a double slash and a data URI pass through unchanged, and an empty string stays empty.

The channel helper builds a Channel struct from a property, an interpolation kind, key times and flat values. interpolation_matches_the_mixer then calls sample on linear, step, cubic spline and rotation channels. Linear clamps before the first key and after the last, step holds a value until the next key, cubic spline reads in-tangent, value and out-tangent triples, and rotation interpolates quaternions on the sphere. Enums such as Property and Interpolation carry the choice, and sample matches on them.

```mermaid
classDiagram
Channel --> Property : animates
Channel --> Interpolation : mixes with
```

## Clip looping and errors
Lines: 170-202

clip_time_loops_like_loop_repeat builds a Clip by hand and checks that time wraps around its duration, so 1.25 becomes 0.25 and 1.0 becomes 0.

The last test checks error handling. A material with alphaMode MASK makes from_glb return Err, and unwrap_err pulls out the error to compare against GltfError::Unsupported, a struct-like enum variant with a field and a why message. A plain material gives defaults. Bytes that are not a glb give GltfError::Invalid, checked with the matches macro, which tests a value against a pattern.

These tests belong to the gltf module and run with cargo test. The loader code is defined in the gltf mod.rs file.
