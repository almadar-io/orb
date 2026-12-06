## What this file is for
Lines: 1-54

This file is the mapper for the chemistry-canvas pattern. It is a port of the web ChemistryCanvas component in its 2D mode. From props it derives containers, bonds, reaction arrows, atoms with element, charge and lone pairs, and an equation, all as shapes in canvas pixels, and then hands them to the shared canvas atom. The 3D mode is a three.js scene and is refused with an error.

The imports bring in the canvas module and its CanvasSpec, the Shape builder with Align and Dash, the DiagramTheme, and serde_json Value. A HashMap and the PI constant come from the standard library. LONE_PAIR_ANGLES is a const array of four angles, a fixed size array whose length is part of its type.

Four small helpers read JSON. f returns an optional f32, s returns an optional string slice borrowed from the value, and list returns a slice of values or an empty slice. s and list carry an explicit lifetime parameter a that ties the returned borrow to the input value, so the compiler knows the slice cannot outlive the JSON it points into. bond_state_color is a match on a string that maps forming, breaking and highlight to tone names.

element_tones builds a HashMap from element symbol to a series tone, in order of first appearance. The entry API with or_insert_with only calls the closure when the key is new, and the map length at that moment gives the next palette index.

```mermaid
flowchart LR
A[Props] --> B[Helpers f s list]
B --> C[element_tones]
B --> D[bond_state_color]
```

## Containers, bonds and arrows
Lines: 56-166

container_shapes pushes into a mutable vector passed by mutable reference, so the caller keeps ownership and the function appends. It draws an optional liquid level rect first, using a fraction of the height, then the outline rect. The divider match turns a string into Option of Option of Dash: outer None means no line, inner None means a solid line. A closure label captures nothing and builds centered text, then left, right and bottom labels are added only when they are non empty, using filter on the option.

bond_shapes takes the two end points as a tuple of tuples. Its colour comes from the bond or from its state, and the matches! macro with then_some gives a dashed style for forming and breaking bonds. In parallel style it computes a unit perpendicular from the bond direction, using hypot with a floor to avoid division by zero, and draws one, two or three offset lines. A slice of offsets is chosen by a match with array literals. Otherwise it draws one line whose width depends on the bond order.

arrow_shapes converts an angle from degrees to radians, computes the end point with cosine and sine, draws a bold arrow, and adds a label above its midpoint when given.

```mermaid
flowchart LR
A[container_shapes] --> B[Rect and divider]
C[bond_shapes] --> D[Single lines]
C --> E[Parallel lines]
F[arrow_shapes] --> G[Arrow and label]
```

## Atoms and the derive step
Lines: 168-256

atom_shapes starts with a let-else that returns early when x or y is missing. It picks a color from the explicit color, then the element tone, then series-1. It draws a filled circle, the element text, an optional charge text at the upper right, and lone pair dots. The number of pairs is clamped to zero through four and rounded up, and the code takes that many angles from the constant array with an iterator. Each pair is two small dots placed on either side of a compass point, offset along the perpendicular.

derive_shapes is the public function. It builds the tones map and a map from atom id to position, then pushes shapes in paint order: containers, bonds, arrows, atoms, the equation and finally any authored shapes. A bond is skipped when an endpoint id is unknown: zip pairs the two optional strings and and_then with the question mark operator looks both up, returning None if either is missing. The equation text is centered at the canvas width.

```mermaid
sequenceDiagram
participant D as derive_shapes
participant C as container_shapes
participant B as bond_shapes
participant A as atom_shapes
D->>C: each container
D->>B: each bond with ends
D->>A: each atom
```

## The map entry point
Lines: 258-271

map first refuses a 3d mode by returning the UnsupportedMode error variant of CanvasSceneError. Otherwise it reads the width, derives the shapes, builds a CanvasSpec with the chemistry-canvas name and a default size of 600 by 400, and calls canvas::render with the theme from theme_for. Errors are carried by Result instead of exceptions.

## Tests
Lines: 273-875

The test module defines fixtures for water, carbon dioxide, a titration and an osmosis container, each mirroring a std behavior's default config, and helpers that extract text rows and straight line segments from the packet. The tests cover atoms with element and charge text, lone pair placement and clamping, parallel and thick bond styles, bond state colors and dashes, skipped bonds to unknown atoms, tone assignment per element, container liquid and dividers, arrows, paint order, equation placement, the 3d refusal, hit testing with the authored click event, and the series override. Several use a control case to prove the check can fail.

The rest of the crate reaches this file through the learning module map function, which dispatches the chemistry-canvas name here. Shape, theme and the canvas atom are defined in sibling files.
