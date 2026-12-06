## What this file is for
Lines: 1-33

This file is the field-reading layer of the canvas_scene3d module. It reads a drawable's fields from JSON: numbers, vectors, colours and positions, and it builds the errors that name a bad field. It begins with use super::*, so it takes everything its parent module imports, such as Value, Fields, DMat4, CanvasSceneError and the colour helpers.

Every function is pub(super), which means visible to the parent module and its other children but not outside the module. That keeps these helpers internal to the scene builder while letting the sibling files, such as material, models and flat, share them.

euler_xyz builds a rotation matrix from three angles in the order Rx times Ry times Rz, matching the XYZ Euler order of three.js. The parameter is a destructured array pattern, so the three angles get names in the signature. clamp_segments defaults to 24, rounds like JavaScript, and clamps to the range 3 to 64. js_round adds one half and takes the floor, which is how JavaScript rounds halves.

drawable_nodes accepts one value or an array, checks that each item is an object whose type is a string, and names the failing index in the path. It then calls to_drawable_nodes, defined elsewhere.

## Error constructors and key checks
Lines: 34-62

unsupported wraps a message in CanvasSceneError::Unsupported3DContract. undrawn builds the error for a prop that is declared but not yet drawn, naming a step number of a plan. bad prefixes a field name to any message that implements Display; the generic bound impl Display lets callers pass a str, a String or another error. join builds a dotted path.

present returns a value only if it is non-null, so a JSON null counts as absent. The returned reference carries the same lifetime as the map it came from. check_keys finds the first key not in an allowed list and reports it as not a declared prop, which makes unknown props an error instead of being ignored.

```mermaid
flowchart LR
A[present] --> B[number]
B --> C[opt_number]
D[join] --> E[bad]
E --> F[unsupported]
```

## Typed readers
Lines: 63-117

number reads a finite f64 from a value. The optional readers opt_number, opt_bool, opt_str and opt_object follow one pattern. Each calls present, maps the value through a check that returns a Result, and calls transpose to turn Option of Result into Result of Option. The result has three states: Ok(None) for absent, Ok(Some) for valid, and Err for a wrong type, with a path such as the parent path joined to the key.

opt_str and opt_object return borrowed data, so they carry a lifetime parameter that ties the result to the input map. That avoids copying strings.

## Vectors, positions and colours
Lines: 118-187

triple reads a three element array of numbers. f32x3 narrows it with an array map. scene_pos reads an object with x and y required and z optional and defaults to zero, rejecting other keys. The inner closure axis chains ok_or_else and and_then, so a missing coordinate reports a required error and a bad one reports a number error. required_pos makes position mandatory.

rgb parses a CSS colour, refuses any alpha other than one because the three host drops alpha, and converts from sRGB to linear light with srgb_to_linear_rgb, defined elsewhere. opt_rgb is its optional form, and rgba keeps alpha.

```mermaid
sequenceDiagram
participant C as Caller
participant R as rgb
participant S as css
C->>R: value and field
R->>S: parse string
S->>R: four floats
R->>C: linear rgb or error
```

## The css parser and how the crate uses this file
Lines: 188-200

css reads the string and calls parse_css_color, adding a hint that theme tones and var references resolve only in the web host. The other files of canvas_scene3d, including material.rs, models.rs and flat.rs, call these helpers to read each field of a drawable, so every bad value surfaces as an error that names its path. This file holds no state and no types of its own, only functions.
