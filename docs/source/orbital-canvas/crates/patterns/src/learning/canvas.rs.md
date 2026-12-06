## What this file is for
Lines: 1-57

This file defines the LearningCanvas atom that every learning molecule renders through. A scene is a list of shapes in a width by height space, plus readout chips and trace panels that the file derives itself, and the whole thing is fitted into whatever viewport the host gives. It sits in the patterns crate under the learning module, next to the per-molecule mappers that feed it.

The imports show the layering. Shape, PaintCtx, Point and ShapeType come from the sibling shape module, DiagramTheme from the theme module, and the packet and transform types come from the orbital_canvas_base crate. Parsing helpers get_f32 and get_string come from orbital_canvas_map. This file never touches a GPU or a window: it only produces draw commands as data.

The data types are plain structs deriving Debug and Clone. Readout is a label, a value and an optional color. TraceSeries holds samples and optional styling, and TracePanel holds optional geometry plus its series. Optional fields use Option, which makes absence explicit in the type instead of using sentinel values. CanvasSpec gathers everything a render needs, with a static string for the pattern name.

```mermaid
flowchart LR
A[CanvasSpec] --> B[Shape list]
A --> C[Readout]
A --> D[TracePanel]
A --> E[Particles]
D --> F[TraceSeries]
```

## Parsing particles
Lines: 58-141

Particles is a struct that carries a ParticleSource, a stride, a radius and a palette. It derives PartialEq as well, so tests can compare it directly.

parse_particles takes an optional borrowed JSON value and returns a Result of an optional Particles. A missing or null value is Ok(None) through a let-else, which is Rust's way to bind a pattern or bail out early. The local closure bad builds a CanvasSceneError::InvalidProp by splitting a detail string at a colon and space; a closure captures nothing here, but it keeps the error construction in one place.

The function first rejects unknown keys with a matches! macro, so the prop surface is closed. Then it matches on a tuple of two lookups to demand exactly one of data or buffer. A string under data is decoded from base64 into a byte vector, and a buffer object must carry numeric id and device fields, which become a Gpu source. Every other combination returns an error. Stride, radius and palette are read with and_then and ok_or_else, which turn a missing Option into an Err. The question mark operator then returns early on any failure. An empty palette is also refused.

## Readouts and trace parsing
Lines: 143-225

num_text turns a JSON value into display text with a match on the Value enum: strings are cloned, numbers prefer an integer rendering and fall back to float, booleans print, and anything else becomes an empty string.

parse_readouts, parse_points and parse_traces share a pattern: take an optional reference, view it as an array, map over the items with an iterator chain, and collect into a Vec. filter_map with the question mark operator inside a closure that returns Option drops any entry missing a required field. unwrap_or_default gives an empty Vec when the prop is absent. These parsers are lenient by design, unlike parse_particles which errors. opt_f32 is a small helper that reads an optional number and narrows it from f64 to f32 with an as cast.

## The CanvasSpec constructor and theme
Lines: 227-269

from_props is an associated function inside an impl block. It receives the pattern name, the props, default size, and the already built shapes of the molecule. Width and height read from props with a default and are clamped to at least one, so later divisions are safe. An empty backgroundColor string is filtered out. interactive defaults to false, and the click and hover event names are read as optional strings. Particles start as None and the learning canvas atom fills them in.

theme_for builds the DiagramTheme from the props. It collects an optional series palette override into a Vec of strings and chains from_scene with with_series. The doc comment gives the order: heritage color scheme first, then an optional resolved canvasTheme, then the series palette.

## Readout chips and trace panels
Lines: 271-440

readout_shapes lays out status chips along the top right. It reads a text pixel size from the theme, derives chip height, padding and dot size, then walks the readouts keeping a right edge and a row y. Chip width is estimated from the character count. When a chip would cross the left margin, the row moves down and the edge resets, which is simple wrapping. Each readout emits three shapes through a builder style API on Shape: a rect, a colored dot circle and a text. Methods chain because each takes and returns the value. rgba_css formats the theme ground color as a string the painter parses back.

trace_shapes draws one sparkline inset. Geometry defaults come from unwrap_or_else closures, so defaults are only computed when needed, and the panel stacks upward by its index k. It collects references to all points, and the local closure fold computes the minimum and maximum for a coordinate; when both are equal it widens the range by one so the later division is not by zero. The function takes a plain function pointer type fn(&Point) -> f32, and the two calls pass non-capturing closures. It draws a frame rect, then for each series maps samples into the frame, draws line segments from windows(2), a dot at the last point, and a legend entry when there is more than one series or no y label. Axis labels are right aligned text shapes.

```mermaid
flowchart LR
A[TracePanel] --> B[Frame rect]
A --> C[Series lines]
A --> D[End dot]
A --> E[Legend]
A --> F[Axis labels]
```

## Payloads, fitting and rendering
Lines: 442-581

type_name maps each ShapeType variant to a string with an exhaustive match, so adding a variant forces an update here. shape_payload builds the JSON object with type and index, and adds id only when the shape has one, using the json! macro.

fit computes a contain fit: the scale is the smaller of the two axis ratios, and the offsets center the scene. It returns a tuple of the transform Xf and the packet size; with no viewport it returns the identity transform and the scene size.

render is the core. It clones the authored shapes into a derived vector, appends trace shapes and readout shapes, and creates a PaintCtx that borrows that vector as siblings. The borrow means the context lives no longer than the vector. Draw commands start with a Clear of the ground color, then particles if present, then every non text shape, then every text shape, so text always lands on top. If the spec is interactive, each authored shape that has bounds becomes a Hit with a rect scaled into viewport coordinates and an Emit for hover and click events. Flattening an array of Option references collects only the events that are set.

The private trait IntoScene is implemented for GameRenderPacket to wrap a packet and hits into a MappedScene, filling the rest with Default.

```mermaid
sequenceDiagram
participant M as Molecule
participant R as render
participant S as shape paint
M->>R: spec and theme and viewport
R->>R: fit then derive shapes
R->>S: paint non text then text
R->>M: MappedScene with hits
```

## Tests and how the crate uses this file
Lines: 583-796

The test module checks the letterbox math, the clear color and background override, text ordering, readout chip count and right alignment, row wrapping, trace scaling and legend rules, tap resolution to the topmost shape with the web payload, and hit regions following the viewport fit. Several tests include a control case that proves the assertion can fail.

The rest of the crate uses this file as the shared atom. Each molecule mapper builds its shapes, calls CanvasSpec::from_props, theme_for and render, and the learning_canvas mapper also calls parse_particles and fit directly. The module list in learning mod.rs names this file as canvas.
