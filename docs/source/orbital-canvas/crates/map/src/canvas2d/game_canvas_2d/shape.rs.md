## What this file is for
Lines: 1-91
This file paints draw-shape drawables: vector paths, SDF shapes with materials, gradients, fill patterns and strokes. It is a submodule of the game_canvas_2d mapper and starts with use super star to share the parent's imports. A constant sets 24 segments for approximating an ellipse as a polygon fan.

path_xf builds the Xf transform for a path shape's d string: the projected position plus offsetX and offsetY, scaled by tile width, zoom and the shape's scale. dash_unit gives the screen pixels per authored dash unit, and for a path shape it includes the shape's own scale so a dash stays on its outline at any size. animated_shape returns an Option of a cloned node: when the animation plays at the clock, it overwrites listed keys such as offsetX, rotate, opacity, fill or blur with the track value, and special-cases shadow.color and shadow.blur using entry and or_insert_with. Returning Option lets the caller say that nothing animates and keep the original borrow.

## Gradients, patterns and paths
Lines: 93-179
shape_gradient reads the stops array. It maps each stop to Some of a GradientStop and uses collect into Option of Vec, so one bad stop yields None for the whole gradient. A local closure point converts a named x and y object to a screen Vec2. The kind decides between Gradient::Linear, Radial and Conic with a match on a string; unknown kinds return None. The question mark operator works on Option inside this function because it returns Option.

polygon_segments converts points into MoveTo, LineTo and Close segments. shape_fill_pattern builds FillPattern::Noise with defaults taken from get_f32, or FillPattern::Image with a url.

## Styled paths and the SDF test
Lines: 181-265
PathPaint bundles fill, stroke, gradients, pattern, opacity and a separate_paint flag, so push_styled_path takes one argument instead of seven. push_styled_path destructures it in a let. If a pattern exists or paint is separate, it pushes fill, pattern and stroke as separate commands, cloning the segments for all but the last; otherwise it pushes one GradientPath. The clone is needed since each command owns its Vec.

is_sdf_shape chooses the SDF pass for capsule, arc and polygon, or when corners, material or backdrop are set. number_array turns a JSON array into Vec of f32 inside a Result, collecting with the error short-circuiting.

```mermaid
flowchart LR
A[draw-shape] --> B[is_sdf_shape]
B -->|yes| C[paint_sdf_shape]
B -->|no| D[paint_vector_shape]
C --> E[DrawCommand Sdf]
D --> F[Path and Poly commands]
```

## Inset outlines
Lines: 267-359
inset_outline builds a second node for a shape with an inset: the same shape, a gap smaller, stroke only. It validates stroke, strokeWidth and gap with filter and ok_or_else, clones the node, and removes the keys that must not repeat, such as fill, shadow and animation. For a rect or capsule it shrinks width and height by twice the gap, shifts the offsets, and reduces each corner radius by the gap, clamped at zero. For an ellipse it reduces both radii. Other shapes are an error. A zero or negative result gives Ok of None, so no inner outline is drawn.

## Choosing a painter
Lines: 361-428
paint_shape handles an inset by painting the outer shape and then the inner one, each through a recursive call, after removing inset and animation from the outer copy. Otherwise it decides whether the shape needs the SDF pass. A non SDF shape goes to paint_vector_shape; an SDF shape goes to paint_sdf_shape with the animated node if there is one. The pattern as_ref().unwrap_or(node) shows how a borrowed fallback is chosen without cloning.

## Building an SDF shape
Lines: 430-684
paint_sdf_shape needs a position and refuses gradients, patterns, blur and non-default blend modes by logging a gap. It maps the shape name to an SdfKind enum and computes the screen rectangle: an ellipse from a centre and radii, other shapes from an anchor and size. Corners are valid only on rect shapes and need four radii with a kind of round, bevel, notch or scoop. An arc needs a thickness and gets start angle and sweep; a polygon needs 3 to 64 sides and a starRatio above zero and at most one.

A material needs WGSL text, which is checked by check_material in the base crate, up to eight params, and an optional anchor time. since is the elapsed seconds since the anchor. Stroke dashes expand a one or two element array. A shadow needs a colour and a non-negative blur and gets a sigma; a hard offset shadow keeps a small sigma so its edge is crisp. When there is nothing to draw, the function returns early. The match on a slice pattern, such as [one] or [on, off, ..], is a language feature that destructures slices by length.

```mermaid
flowchart LR
A[node] --> B[SdfKind]
A --> C[corners and arc]
A --> D[material]
A --> E[stroke and shadow]
B --> F[DrawCommand Sdf]
D --> F
```

## Rotation, hit region and backdrop
Lines: 692-747
When rotate is nonzero, the rectangle's centre is rotated about a pivot, given as fractions of a tile with a default of one half. Standard sine and cosine formulas move the centre, and the rectangle is re-centred. If the shape is a pointer region, a Region is pushed. The final Sdf command carries kind, rect, corners, arc, polygon, fill, stroke, shadow, rotation, opacity and material. wrap_backdrop in layer_props, defined elsewhere, then wraps it when a backdrop is set.

## The vector shape painter, part one
Lines: 749-901
paint_vector_shape returns nothing but logs gaps for a missing shape, position, unsupported blend mode or invalid shadow. It computes blur, an additive flag for blend mode lighter, a shadow pair, gradients and pattern, and whether a vector style is used. Fill and stroke colours get their alpha multiplied by opacity. A Stroke is built with dash lengths scaled by dash_unit, a butt cap and a miter join. If there is nothing to paint and no hit id, it returns, since a hit area may paint nothing.

The cell and rect cases follow. A cell takes its outline from the projector and maps each point; a rect computes a screen rectangle and four corner points. In both, a styled shape goes through push_styled_path, and a plain one pushes a Poly or Quad plus a stroke path.

## The vector shape painter, part two
Lines: 902-1161
The ellipse case computes points on a 24 segment fan for the fill and an Arc path segment for the stroke or styled paint. The poly case maps authored points through offset and tile width with filter_map. The path case parses the d string with parse_path_data using path_xf, logging a gap when it is malformed. An unknown kind logs a gap.

After the match, blur wraps each new command in a Blurred command with a radius, drained and collected back. A rotation transforms the new commands about the pivot using transform_group_commands. A shadow inserts a Shadow command in front, copying the commands with to_vec and using a sigma of half the blur. An additive shape wraps its commands in an AdditiveGroup. Last, a hit region gets its bounds from commands_bounds or the geometry fallback.

```mermaid
stateDiagram-v2
[*] --> Drawn
Drawn --> Blurred : blur above zero
Blurred --> Rotated : rotate nonzero
Drawn --> Rotated : rotate nonzero
Rotated --> Shadowed : shadow
Shadowed --> Additive : lighter
Additive --> [*]
```

## The stroke helper and how the crate uses it
Lines: 1163-1186
push_shape_stroke takes a slice of points and an optional Stroke. It uses let else to return early when there is no stroke or no first point, builds MoveTo and LineTo segments, closes the path, and pushes a Path command with no fill. The parent mod.rs calls paint_shape for draw-shape and for each item of a draw-shape-layer. group.rs relies on the SDF commands this file produces when it builds a smooth union, and origin and group code consume the regions it records.
