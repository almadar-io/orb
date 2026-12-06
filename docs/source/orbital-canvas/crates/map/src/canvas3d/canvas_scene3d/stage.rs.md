## What this file is for
Lines: 1-4

This file builds the stage a 3D canvas sets: its camera and orbit pose, lights, grid, post-processing, bounds and interaction data. It is a child of canvas_scene3d and begins with use super::*, so it shares the parent's imports and the helpers from fields.rs. Its functions are pub(super), so the parent and its other children can call them but nothing outside can.

The parent's compose_with calls these functions in turn while it assembles a Scene3D.

## Post-processing and interaction
Lines: 5-76

post_settings reads the optional post object. It uses a let-else to return Ok(None) when absent, then check_keys to accept only bloom and vignette. Each effect is read the same way: an optional object, a check of its allowed keys, and a struct built from numbers with defaults such as one for bloom intensity. The function ends with then_some, which gives Some only when at least one effect is present.

interaction decides whether orbit controls are on and builds the cell index. Controls are on unless camera.controls is false or the camera follows. The index lists each drawn item that has an id, but only for positions with whole numbers, since the host's hit index can only match those. The result uses struct update syntax with Default for the other fields.

```mermaid
flowchart LR
A[Camera props] --> B[Controls and follow]
C[Drawn items] --> D[Whole cells only]
B --> E[Interaction]
D --> E
```

## Grid and bounds
Lines: 77-142

grid mirrors the host's drei Grid. It is sized to the scene bounds plus a cell on each side, at least ten, and centred on them. A closure tone reads a theme tone as linear rgb and falls back to white. The colours come from the grid and axis tones.

Bounds is a small struct with four f64 fields, deriving Debug, Clone and Copy. Because it is Copy, it is passed around by value or reference without ownership concerns. scene_bounds folds over drawn_items with get_or_insert, which creates the bounds from the first position and then widens them with min and max. With nothing drawn it returns zero to ten on both axes.

## The camera
Lines: 143-279

camera reads an optional camera object, checks the allowed keys, and reads pos, target, zoom, fov, mode, azimuth and elevation. Mode is matched against a set of literals using an at-binding, m @ (a | b), which keeps the matched string while testing the alternatives. Zoom must be above zero and fov must be between zero and one hundred eighty.

The framing differs by mode. For follow and chase the offset is fixed, an elevation is applied through a tangent of the clamped angle, and an azimuth turns the offset with sin and cos. For other modes the distance comes from the scene size divided by zoom, and the mode picks a framed offset. An authored pos replaces the eye. The result is a Camera with a perspective projection and fixed near and far planes, with positions converted from DVec3 to f32 arrays.

```mermaid
stateDiagram-v2
[*] --> ReadProps
ReadProps --> Follow : follow or chase
ReadProps --> Framed : other modes
Follow --> Eye
Framed --> Eye
Eye --> [*]
```

## Orbit pose
Lines: 280-300

orbit_controls_pose reproduces where OrbitControls would put the camera at rest. It converts the offset from the target into an angle around the vertical axis and a polar angle, caps the polar angle just under a quarter turn, clamps it away from the poles by a tiny epsilon, limits the distance to between two and one hundred, and converts back. The constant EPS is declared inside the function, so it is visible only there.

## Lights
Lines: 301-429

lights validates the lighting object and returns a tuple of Lights and ToneMapping. The tone mapping is aces by default, or none. It reads the ambient, directional, hemisphere and point lights, each with its own allowed keys. Defaults come from the theme for the ambient strength, key colour and key intensity, and from fixed numbers for the rest. An ambient light with a position is an error. The directional light gets shadow settings only when shadows are on, using then_some. Point lights are read from an array with an index in each error path.

The parent calls this function once per scene. It is defined here so the lighting rules live beside the camera and grid rules.
