## What this file is for
Lines: 1-30
This is the unit test file of the learning 3D scene module. The parent module declares it with mod tests, and it begins with use super::star, so the private builders such as cylinder_between and the P3 alias are visible to it, which shows how a child module sees private items of its parent.

Four helpers are defined. The function drawables returns the drawables array of a built node, expecting it to exist. The function close compares a JSON value to a float within a tiny epsilon. The function at checks the x, y and z of a position, and rot checks three rotation angles, both through the close helper. The function err unwraps a failed result and returns the message of the Unsupported3DContract variant, panicking for anything else, which makes the later asserts about messages short.

## Wrapper settings and refusals
Lines: 31-145
The first test says that an empty node gives the wrapper's fixed canvas, compared with a whole json value using assert_eq on Value. It then builds a scene and checks there are no meshes, no grid and shadows on. The second test shows pass-through: showGrid, shadows, backgroundColor, series, lighting and keyMap carry over, interactive false turns into controls false on the camera, and the card title is not scene data.

The third test checks error messages by name: an unknown prop is reported as physics-canvas.bogus, a body row with an extra mass field is accepted because rows are lenient, a 2D-only sceneObjects with content is refused, a missing x is reported by path, and camera pos is refused. Controls show empty 2D-only props are fine, and a 2d mode returns UnsupportedMode matched with a guard pattern. The next test shows that an empty meters list is allowed but a drawn one is refused with a message containing physics-canvas.meters: 2D only.

```mermaid
flowchart LR
A[Node JSON] --> B[learning_canvas_node_3d]
B --> C[Canvas node]
B --> D[Contract error]
```

## Physics geometry
Lines: 146-282
The cylinder test places a segment from the origin to three, four, zero, and expects the midpoint, a height of five, a rotation computed with atan2 and a half pi tilt, twelve segments, and None for a zero-length segment. The physics test builds two bodies with a rod, a label, a velocity and a force, and counts six drawables in order. It checks the rod radius rule, series tones by index, the label as an exact json value, and the arrow group with a shaft and a cone tip, with the arithmetic written in comments.

The trail test builds a short trail with a repeated point and a long trail of three hundred and one points, and checks that the degenerate segment is skipped and that the long one is capped at one hundred and twenty-eight segments by downsampling. The surface test checks vertices, the two triangle faces split across two bands by centroid, band colors, opacity and arrows with labels, and shows a control with no bands gives one sheet and a short heights list gives a path error.

```mermaid
sequenceDiagram
participant T as Test
participant B as builder
T->>B: JSON node
B-->>T: drawables
T->>T: assert positions and radii
```

## Biology, chemistry and lattices
Lines: 283-437
The biology test covers an edge with a label, two nodes with a capsule shape and opacity, and a helix with two rungs, one unwound. It checks drawable counts, radius rules, positions with PI and sine, the rung color override, a padded rung being muted and its marker having no id. The chemistry test builds single, double and triple bonds, offset by perpendicular steps of 0.2178, an arrow with a label, atoms colored by element in order of first appearance, and an explicit color.

The lattice tests check sites on an x edge, labels, a selected site with a larger radius and highlight color, a bond that stops at the block edge, and a highlightCell dimming of a site and bonds to it.

## Theme resolution
Lines: 438-479
The last test builds a SceneTheme default, inserts tone overrides, and maps a node with three bodies: a literal red, a default series tone and an empty color that takes ink. It converts expected colors with srgb_to_linear_rgb from the base crate and compares them to the mesh material color. It then adds a series list and shows the literal stays. The last check shows that a label adds exactly one billboard mesh. The tests are compiled only for the test configuration and nothing else in the crate uses them.
