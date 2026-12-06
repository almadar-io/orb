## What this file is for
Lines: 1-71

This file defines the pen every diagram mapper draws with. Callers pass geometry in scene units, and the pen turns it into packet draw commands in packet units, scaling everything by one transform. Every color resolves through the scene's DiagramTheme, and a CSS variable color such as var(--color-primary) maps to the tone that variable feeds. It sits in the diagram module of the patterns crate and imports the theme and Rgba from the learning module, the scene types Drag, Emit, Hit and MappedScene, and many packet types from the base crate.

Two private consts are BASELINE_TO_MIDDLE, the offset from an SVG text baseline to the middle of the em box, and CURVE_STEPS, the segments used to flatten curves.

Ink is a public struct holding a color, a width, a dash vector, a line cap and a line join. Its constructor new makes round caps and joins with no dash. The methods dashed and butt take self by value, change it and return it, which is the builder style: ownership moves in and out, so calls chain. with_alpha, tint and mix are free functions on four-float color arrays. Taking c by value as mut copies the array, so the caller's color is untouched. mix blends two colors linearly in sRGB, as the CSS color-mix function does.

```mermaid
classDiagram
Pen --> Ink : strokes with
Pen --> Motion : animates with
Pen --> MappedScene : finish builds
```

## The Pen struct and colors
Lines: 73-145

Pen has a lifetime parameter, written with an apostrophe a. It holds a shared reference to the theme, so the pen cannot outlive the theme. The other fields are the transform xf, the command list cmds, animations, hits and drags.

tone looks a named tone up in the theme and falls back to the ground color with unwrap_or. card and muted return theme surface colors. paint resolves a color prop that is a tone name, a CSS literal or a var token. A let-else returns the fallback tone for an absent or empty value, strip_prefix and strip_suffix peel the var wrapper, and anything else goes to the theme's mark_color. token maps the standard theme token names to tones and, for an unknown token, calls gap_once to report a gap once and uses the fallback.

## Paths and shapes
Lines: 147-316

p and stroke are private helpers. stroke scales the width and dash lengths by the transform scale, so ink is described in scene units. clear pushes a Clear command. The private path method pushes a Path command and silently does nothing if there is neither fill nor ink, and it maps the optional ink into a stroke with Option::map.

polyline transforms points and builds MoveTo, LineTo and an optional Close segment, with Vec::with_capacity to allocate once. svg_path parses SVG path data with parse_path_data from the base crate, and unit_path draws a glyph path in a unit square by composing a new Xf. Both match on the Option result and report a gap if the data is malformed. line, circle and ellipse build on these. A circle is one Arc segment. An ellipse is flattened to 64 points because arcs carry no rotation. rrect clamps the corner radius and builds four lines and four arcs, with closures that take the pen as a parameter, so they do not borrow it across calls. Bezier helpers cubic_points and quad_points are associated functions with no self that sample the curve at CURVE_STEPS and return a vector of points.

```mermaid
flowchart LR
A[Scene units] --> B[xf transform]
B --> C[PathSegment list]
C --> D[Path command]
```

## Text, animation and hits
Lines: 352-519

text subtracts a baseline offset and calls text_middle, which calls the private text_face with the Sans family. mono_text_middle passes Mono. text_face skips empty text and pushes a Text command with scaled size and position.

animated takes an origin, a Motion and a closure with the impl FnOnce bound, meaning a generic argument that is called once. It records how many commands exist, runs the closure with a mutable borrow of the pen, and records the end. If the theme's motion is off, or nothing was drawn, it declares nothing and the rest frame still stays. Otherwise it pushes an Animation covering that command range, with the origin transformed and keyframe dash offsets scaled, using struct update syntax with the dots.

push adds a raw command. hit registers a tappable region in packet units and ignores an empty emit list. finish takes self by value, which consumes the pen, and builds a MappedScene with a GameRenderPacket, filling the other fields with Default::default.

```mermaid
sequenceDiagram
participant C as Caller
participant P as Pen
C->>P: animated with closure
P->>C: run draw
P->>P: push Animation
C->>P: finish
```

## Motion, frame and radial fade
Lines: 521-617

Motion mirrors a CSS keyframe animation with a duration, a delay, an optional iteration count where None means infinite, an easing, a base rotation and keyframes. new, delayed and from_rotation build it in the same chained style as Ink.

frame calls the fit function from the learning canvas code to lay a scene out in the viewport and returns the transform and packet size.

A second impl block for Pen, written with an anonymous lifetime, adds radial_fade. Because the vector layer has no gradients, a CSS radial gradient is drawn as 14 stacked ellipses whose alpha accumulates to follow the stops. The closure target interpolates alpha between stops, and the focus shifts the inner discs. A const inside a function is scoped to it.

## Tests and use
Lines: 619-695

The tests check that animated records the command range it drew, the origin and the scaled dash phase, and that an empty range or a theme with motion off declares no animation but still draws the rest frame.

Every diagram mapper in the module, such as graph_view, atlas_sprites and effect_glyph, creates a Pen, draws with it and calls finish. How they call it is defined in those files.
