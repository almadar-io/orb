## What this file is for
Lines: 1-38

This is the root module of canvas_scene3d. It turns a canvas node with mode 3d into a Scene3D, a retained scene that rebuilds what the three.js host builds today. Anything the pattern declares that this slice does not draw is a typed error naming the field, never a silent drop.

The long list of use declarations pulls in the crate's error type, the 2D mapper's to_drawable_nodes, the skinned mesh module, the glam maths types, and many model types from orbital_canvas_base::scene3d such as Camera, Lights, Material, MeshInstance and Scene3D, plus the paint crate's asset, atlas, glTF and label helpers. Child modules use super::*, so these imports are shared by every file in the directory. A type alias, Fields, names a JSON map once, and STEP_PARITY is a constant for the plan step number.

## The scene theme
Lines: 39-123

SceneTheme is a struct of the theme values the scene needs: a ground colour, ambient and key light strengths, a key colour, roughness and metalness defaults, a flat shading flag, an outline value, and a map of diagram tones. It derives serde::Deserialize with default and rename_all camelCase attributes, so it can be read from JSON and missing fields take their default.

The Default impl is written by hand and holds the fallbacks that the web resolver uses when a theme declares none of these variables. from_canvas_theme reads a host canvasTheme: a ground of transparent becomes None through then, tones set to currentColor are left out, and each scene number replaces the default only when present. Every read uses the helpers from fields.rs and returns early with the question mark operator on a wrong type.

## The public entry points
Lines: 124-213

Several public functions give the same scene at different levels of clock information. scene_from_canvas_node uses the default theme. scene_from_canvas_node_themed draws the scene at rest, with animations left unapplied. scene_from_canvas_node_at samples animations at an elapsed time on the canvas clock, and scene_from_canvas_node_at_epoch adds a wall clock for effects and sprite sheets. Each checks that its times are finite and not negative before going on, and each ends by calling the private compose.

compose calls compose_with with no preview. scene_from_canvas_node_with_preview accepts an optional DragPreview, a type re-exported with pub use from orbital_canvas_base. The clock arguments are Option values, so None cleanly means no clock. This layering is a plain way to offer simple and full APIs without repeating logic.

```mermaid
flowchart LR
A[scene_from_canvas_node] --> B[themed]
B --> C[compose]
D[at epoch] --> C
E[with preview] --> F[compose_with]
C --> F
```

## Composing a scene
Lines: 214-413

compose_with carries an allow attribute for too many arguments. It checks that the node is an object with mode 3d, that the viewport is a positive size, and that every canvas key is allowed. It reads the props with canvas3d_props, then pixelsPerUnit as a cell size, grid, post and lighting environment.

It gathers drawable nodes from drawables and children into a vector of path and value pairs, computes the scene bounds, lets worldWidth and worldHeight replace them, and records the drawn positions. With a preview it moves the dragged drawable using with_preview_position and zip.

A Walk struct, defined in the walk module, holds the working state: the theme, the meshes, clocks, scopes and skins. For each node the code finds its position, picks a parent transform from unit_transform, runs walk.drawable, and shades the new meshes when the cell is fogged. The slice walk.meshes[first..] is a borrowed view of only the meshes added by that drawable. After the loop bind_skins runs.

Then the camera, lights, background, grid and interaction are built, a selection ring is added in edit mode, and time is set only if some mesh has a shader, because only a shader reads the clock. The function ends by returning a Scene3D struct.

```mermaid
sequenceDiagram
participant C as compose_with
participant P as canvas3d_props
participant W as Walk
C->>P: read canvas props
C->>W: drawable for each node
W->>C: meshes
C->>C: camera, lights, grid
```

## Follow camera and key checks
Lines: 414-492

follow_start gives the first-frame eye position of a following camera, or None for other camera modes. It computes a distance from the scene span and zoom, and turns the eye about the centre by the azimuth using sin_cos.

drawn_position_of searches the drawn items for the first drawable with a given id and returns its position, using find and map.

check_canvas_keys loops over every key and matches on its name. Interaction and DOM wrapper props are accepted and do nothing, props handled by canvas3d_props are accepted, fit is an error only when true, projection and tileWidth are errors when non-null, and any other key is an error. The match uses or-patterns over many string literals, and the empty block arms show where behaviour is intentionally nothing.

## Child modules
Lines: 493-509

The file ends by declaring the child modules fields, flat, material, models, stage and walk, and glob-importing each with use self::name::*. Items marked pub(super) in the children therefore appear here and in every sibling that uses super::*. A test module is declared under cfg(test). Public callers use the scene_from_canvas_node family and SceneTheme; the rest stays inside this directory.
