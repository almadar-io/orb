## What this file is for
Lines: 1-80
This is the unit test module of the physics canvas mapper. It is pulled in by the parent module through a test-only declaration, so it begins with use super::star and reaches derive_shapes, map, Shape, Dash, Align and CanvasSceneError without naming where they live. It also imports ShapeType from the sibling shape module, DrawCommand and PathSegment from the canvas base packet, and the json macro from serde_json.

Two tiny helpers keep the assertions short. The function of filters a slice of shapes down to those of one ShapeType and returns a Vec of references, which shows borrowing: the result points into the original slice and copies nothing. The function near compares an Option of f32 to a value within a thousandth, using is_some_and so a missing coordinate counts as a failure.

The rest of the top of the file is fixtures. Each fixture is a function returning a serde_json Value built with the json macro, and each mirrors the resolved props that a standard physics behavior renders on its first event: incline, spring, magnetic and live_sim. The incline fixture even recomputes the ramp angle with hypot, atan2 and to_degrees, the way the .lolo source does. Building the inputs as plain JSON is the point: the mapper is a pure function from props to shapes, so the tests need no renderer.

```mermaid
flowchart LR
A[Fixtures] --> B[derive_shapes]
B --> C[Shape list]
C --> D[of and near]
D --> E[Assertions]
```

## Bodies, velocity and force arrows
Lines: 81-149
The first tests run the live_sim fixture through derive_shapes at a 600 by 400 size. One checks that three bodies become three solid circles whose fill is the series tone, and that each velocity becomes a bold arrow whose end is the body position plus velocity times the velocity scale.

A second test uses a paired control: it flips showVelocity to false and expects no arrows, then zeroes one body's vx and expects two arrows instead of three. A control is a nearly identical input that must behave differently, so a pass cannot come from a default. The force test follows the same habit, asserting that forces are absent while showForces is false and then present in the series-5 tone with forceScale applied.

The label test shows defaulting rules. A body with no color takes series-1 for the first and series-2 for the second, the default radius is 12, and a label becomes a Text shape up and to the right of the circle. Mutating a Value by indexing, as in p of bodies then zero then fx assigned json of 1.5, relies on serde_json's IndexMut implementation on Value.

## Vectors, ramps and springs
Lines: 150-283
The incline test checks the ramp as a triangle polygon with three exact corner points, the label placed at a weighted centroid, an ellipse arc of width 44, and three labeled vectors in order mg, N and f. The vector label test pins a rule: a label sits eight pixels past the arrow tip, and a zero-length vector points up from the body edge. Another test checks that a vector naming an unknown body draws nothing, while a free point vector can scale and dash.

The spring tests count geometry. The coil is a polyline of twenty points, hence nineteen segments, starting with a lead-in from the anchor, swinging seven pixels off the axis and alternating sides, using the windows method on a slice to compare neighbors. A rod is one solid line and a string is one dashed line, and a constraint whose endpoint is missing draws nothing. The wall test expects nine thin hatch lines spaced every fourteen pixels and a left-aligned label.

```mermaid
stateDiagram-v2
[*] --> Resolved
Resolved --> Drawn : both ends found
Resolved --> Skipped : unknown body
Drawn --> [*]
Skipped --> [*]
```

## Fields, trails and arcs
Lines: 284-413
Authored shapes pass through last, in the derived order, and the test proves it by blanking the shapes array and checking the length drops by exactly one. The magnetic field tests count a lattice: for kind into, nine columns and six rows give fifty-four rings and a hundred and eight cross strokes, with the cross half-arm computed from the ring radius times the reciprocal square root of two. Kind out swaps the crosses for a solid dot, and kind arrows follows an angle where ninety degrees points down the screen. One test guards a non-positive spacing so the lattice loop cannot hang.

Trails fade from the oldest segment, with opacity rising linearly, and fade set to false gives a flat 0.6 times the trail opacity. A trail with fewer than two points draws nothing. Angle arcs default to radius 26 and put their label on the bisector at one and a half times the radius.

## Scene objects, meters and the scene mapper
Lines: 414-526
The ground, pivot and box test locks the geometry the web version uses: hatches at seven, twenty-one, thirty-five and forty-nine, a filled bob of radius five, and a default box of forty by forty with no fill. The meters test shows bars stacking up from the bottom-left, scaled to the largest value, with text formatting that prints 4.5, 9 and 3.14.

The last four tests move from shapes to the whole scene. The mode test calls map and matches on the error variant UnsupportedMode with a guard pattern. The tap test sets interactive and onShapeClick, calls emits_at at the center of a ball and reads the event name, the id, the type and the index in the payload. The final test checks the draw commands in the packet: at least two arc paths, a text command reading mg, and the readout chips. All of this is reached only from the parent module's tests, since the file is compiled only under cfg test.

```mermaid
sequenceDiagram
participant T as Test
participant M as map
participant S as Scene
T->>M: map props and none
M-->>T: Scene or error
T->>S: emits_at x and y
S-->>T: event and payload
```
