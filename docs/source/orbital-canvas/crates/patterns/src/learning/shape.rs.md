## What this file is for
Lines: 1-100
This file is the one place where a learning shape becomes draw commands. Every learning molecule (physics, chemistry, biology, graphs and so on) derives a list of Shape values in its own mapper, and this module paints them. It is the Rust twin of the drawShape function in the web LearningCanvas component, and it lives in the learning folder of the patterns crate. One shape kind, the venn region, needs boolean clipping that the plain vector layer lacks, so it gets its own handling below.

The imports show the dependencies: the theme module for DiagramTheme, FillStyle, Marker, Rgba and Weight, the base crate for DrawCommand, PathSegment, Stroke, TextAlign and friends, plus the path data parser and the Xf transform. The file uses serde's Deserialize derive so shapes can be read straight from JSON.

Four small enums are declared next. ShapeType lists line, arrow, circle, ellipse, rect, polygon, path, text, axis, grid and venn region, and carries a rename_all attribute of kebab-case so VennRegion reads as venn-region in JSON. Dash and Align have lowercase names. Each marks one variant with the default attribute, which is how a derived Default picks a variant on an enum. Point is a plain pair of f32. Shape itself is a wide struct with camelCase renaming and a struct-level default, so any missing JSON field becomes None. Nearly every field is an Option, which is how the type says that a mark may or may not carry it.

## Builders and tolerant parsing
Lines: 101-264
The impl block for Shape offers constructors named after each kind, such as line, arrow, circle, ellipse, rect, polygon, path and text. They use struct update syntax: write the fields you set and then dot dot Self::new of the kind to fill the rest from the default. The arrow constructor is built from the line constructor by overriding the ty field.

After the constructors comes a fluent builder: color, tone, fill, fill_style, stroke_weight, opacity, dash, align, font_size, text_size, verbatim, angles and id. Each takes self by value with mut, changes one field and returns self, so calls chain without borrowing. Many parameters use impl Into of String so a caller can pass a str or a String.

The parse_shapes function reads an optional JSON array. It uses filter_map over the items so one invalid element is logged through gap_once and dropped rather than failing the whole canvas. That is error handling by Result and match, converting each failure to a None.

```mermaid
flowchart LR
A[JSON array] --> B[parse_shapes]
B --> C[Shape]
B --> D[gap_once log]
E[Builders] --> C
```

## Resolving the look of a mark
Lines: 265-426
PaintCtx borrows the theme and the sibling shapes with a lifetime parameter, and holds the Xf transform and the scene size. A lifetime on the struct says the context cannot outlive the data it borrows.

The helper is_literal_color decides whether a color string is a literal such as a hex value or a tone name such as series-2 by scanning bytes. with_alpha multiplies the alpha channel, default_tone picks grid, axis, label or ink per kind, and dash_list scales the theme's dash pattern. The private Look struct holds the resolved fill, a hatch flag, the stroke color and the width.

The look function is the head of drawShape. It resolves fill and stroke colors through mark_color, picks a stroke weight role, handles the outline fill style by carrying the fill color to the stroke and widening it, and finally maps the FillStyle with a match: outline gives no fill, solid and hatch keep the alpha, tint multiplies by the theme fill opacity. The helper poly_segments builds a path from points, and rounded_rect builds a rounded rectangle from line and arc segments with closures that capture the transform.

## Painting paths, hatches and arrow heads
Lines: 427-572
HATCH_SPACING is a const of six scene units. The function push_path turns segments plus a Look into a DrawCommand: it builds a Stroke from the look and the theme, and then matches on the optional fill. A hatch fill emits a clipped set of diagonal lines followed by an outline-only path, and every other case emits a single Path.

The hatch_cmd function creates a long run of 45-degree line segments spanning the scene and returns a ClippedPath whose clip list holds the region, which is how the hatch stays inside the mark. The function marker_commands draws the arrow head at the end of a line. The size comes from the stroke width with a floor of eight, the two barb points are found with trigonometry, and a match on theme.marker chooses between a filled triangle, an open or line head, or a dot. The match must cover all variants of Marker, which the compiler checks.

```mermaid
flowchart LR
A[Look] --> B[push_path]
B --> C[Path]
B --> D[hatch_cmd]
D --> E[ClippedPath]
F[marker_commands] --> C
```

## The paint function
Lines: 573-766
The public paint function takes a shape, a context and a mutable output vector, and appends commands. It is one large match on the shape kind. Grid walks x and y in steps of at least one and emits many move and line pairs. Axis draws a center line, horizontal when the axis field is x. Line and Arrow use a let-else on a tuple of four options and return early when geometry is missing, which is how missing data paints nothing. Circle and Ellipse build one Arc segment, with the ellipse angles converted from degrees to radians. Rect picks rounded_rect when the theme corner is positive and polygon segments otherwise. Polygon needs at least two points. Path uses parse_path_data and logs when the data is malformed.

Text applies uppercase only when the theme asks for it and the shape is not verbatim, resolves a size from font_size or a named step, and emits a Text command with a halo in the ground color so labels stay readable. The VennRegion arm delegates to venn_region.

## Venn regions and hit bounds
Lines: 767-893
The venn_region function finds circle shapes among the siblings by id using find and the question mark operator inside closures that return Option. It builds an inside list and an outside list of single-arc paths. If no inside circle resolves it returns None. Otherwise it returns a ClippedPath covering the whole scene, filled with the region color, clipped to the inside circles and cut by the outside ones. A tint style doubles its alpha.

The bounds function is the hit box used for taps, with a few pixels of slop that match the web. Each shape kind gets a Rect, and kinds with no useful box, such as axis, return None through the underscore arm. The polygon arm folds over the points with f32 INFINITY and NEG_INFINITY to find the extent.

## Tests for strokes, fills and arrows
Lines: 894-1080
The test module starts with two helpers: ctx builds a PaintCtx with an identity transform and a 200 by 100 scene, and paint_one paints a single shape with the light heritage theme and returns the commands. The tests lean on slice patterns with let-else, such as matching a slice of exactly one Path command and binding its fields, panicking otherwise.

The first tests check that a line is one path in the ink tone at stroke width 1.5, that color, weight and dash each change the stroke, and that a literal fill is solid while a tone fill is a tint at the theme opacity. An outline style paints no fill and uses a bold stroke in the fill color. Opacity scales both alpha values. An arrow adds a four-segment triangle at its tip, and a plain line does not, a paired control. Missing geometry paints nothing. The grid test counts eight lines for a step of fifty and checks the thin width, and the axis tests check both directions.

```mermaid
sequenceDiagram
participant T as Test
participant P as paint_one
participant K as paint
T->>P: Shape
P->>K: shape and ctx
K-->>P: DrawCommand list
P-->>T: commands
```

## Tests for text, venn, hatch and transforms
Lines: 1081-1266
The text test checks alignment, label weight 600, label color, a halo in the ground color, the size steps and a literal font size, and the uppercase rule with and without verbatim by flipping a field on a cloned theme. Venn tests build the region from JSON and expect one ClippedPath with two clip circles and one cut, and a region that names a missing circle draws nothing.

The hatch test expects a ClippedPath followed by an outline path, while a tint is a single filled path. The transform test uses an Xf with scale two and offset ten and checks that geometry, stroke width and text size scale. The parse test shows that a JSON array with one unknown shape type yields two shapes, and the bounds test checks the slop values.

How the crate uses this file: the learning mappers, defined in sibling modules, build Shape lists and call paint for each one, and the hit testing code calls bounds. The physics canvas tests earlier compare their derived shapes to the types declared here.
