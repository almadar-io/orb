## What this file is for
Lines: 1-15

This file is the mapper for the physics-canvas pattern, a port of the web PhysicsCanvas in 2D. It turns bodies, constraints, velocity and force arrows, scene fixtures, trails, vectors, angle arcs, a field lattice and meters into shapes in canvas pixels, then lets the shared canvas atom draw them. The 3D mode is refused.

The imports include serde's Deserialize, the shape builders, the theme, and gap_once from the diagnostics module of orbital_canvas_base, which reports a problem once instead of failing.

## Input records
Lines: 17-114

Eight private structs describe the prop entries: Body, Constraint, SceneObject, Trail, Vector, AngleMarker, Field and Meter. Each derives Debug, Clone and Deserialize, and most also derive Default with the serde default attribute. That attribute fills any missing field with its default value, so a partial JSON object still parses. Optional fields use Option, while required ones such as Constraint from and to do not. Trail uses a field level default for only its points. Vector holds an optional Dash taken from the shape module.

The generic list function reads an array prop and deserializes each entry into a type T. Its bound is the higher ranked trait bound for<'de> Deserialize<'de>, which says T can be deserialized from data of any lifetime, so it owns its values. Entries that fail are dropped with filter_map after a gap_once report, which shows lenient parsing with a visible trace. flag, present and color_or are small helpers; present treats an empty string as absent to match JavaScript truthiness.

## Fixtures, trails and constraints
Lines: 150-365

label_text builds a small text shape. scene_object_shapes matches on the kind string. Ground and wall draw a line plus hatch marks stepped in a while loop with f64 accumulators, ramp draws a polygon from a vector of points, box draws a rect, and pivot draws a dot, a bar and five hatch lines. An unknown kind goes to the catch all arm, which binds the name and reports it once.

trail_shapes needs at least two points and returns one line per segment with an opacity that rises along the trail when fade is on. The iterator range with map and collect builds the vector. Points are Copy, so indexing copies them.

constraint_shapes matches on the kind. A string is a dashed line, a rod is a plain line, and a spring is a zigzag polyline built from two lead segments and sixteen alternating offsets along the perpendicular, drawn with windows(2) as line segments. Local const items inside the match arm hold the coil count, amplitude and lead length. Unknown kinds draw as a rod and report once.

```mermaid
flowchart LR
A[scene_object_shapes] --> D[Shape list]
B[trail_shapes] --> D
C[constraint_shapes] --> D
```

## Vectors, angles, fields and meters
Lines: 367-536

vector_shapes anchors on a named body, looked up in a HashMap, or on its own x and y. If the body is unknown the function returns an empty vector early. It draws a bold arrow scaled by the vector and puts a label beyond the tip along the arrow direction, with a fallback direction for a zero length.

angle_marker_shapes draws an arc as an ellipse with start and end angles and puts a label at the middle angle using to_radians.

field_shapes tiles a region with a lattice. It guards against non positive spacing, which would loop forever, and reports unknown kinds. Two nested while loops step through grid centers. A match on kind draws a small arrow for arrows, a circle with a cross for into, and a circle with a dot otherwise.

format_meter_value prints whole numbers as is and rounds others to two decimals through format and parse, which drops trailing zeros. meter_shapes stacks bar rows from the bottom up. A shared maximum comes from fold with f64::max and a small floor, and each bar width is the clamped ratio times 110.

```mermaid
flowchart LR
A[Vector] --> B[Arrow and label]
C[AngleMarker] --> D[Arc and label]
E[Field] --> F[Lattice]
G[Meter] --> H[Bar rows]
```

## Deriving shapes and the map function
Lines: 538-643

derive_shapes reads every list, the show flags and the two scales, then builds a map from body id to body clone. Shapes are added in the web draw order: field, scene objects, trails, constraints whose two bodies exist, then each body with its circle, label and optional velocity and force arrows, then vectors, angle markers, meters and the authored shapes. The tuple pattern in if let with a boolean true and two options only fires when all three hold.

map refuses mode 3d, reads width and height clamped to at least one, derives shapes, builds the spec, fills particles through parse_particles with the question mark operator, and renders.

## Test modules and use in the crate
Lines: 645-650

Two child test modules are declared under cfg(test): particle_tests and tests, whose files hold the actual tests. The learning module dispatches the physics-canvas name to map here, and the shared canvas, shape and theme modules are defined elsewhere.
