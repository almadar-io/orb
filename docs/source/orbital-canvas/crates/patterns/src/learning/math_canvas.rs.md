## What this file is for
Lines: 1-69

This file is the mapper for the math-canvas pattern, a port of the web MathCanvas component. It lays out a coordinate plane with a grid, axes and tick labels, and then regions, bars, guides, curves, hops, angle arcs, points and vectors, all derived into shapes in canvas pixels. The shared canvas atom draws them.

The imports bring in the canvas module, the Shape builder with Dash, Point and ShapeType, the theme, and the PlotAxes and Projector types from orbital_canvas_base. The Plot struct is public and derives Debug, Copy and Clone. It stores the scales, the box edges, and two private fields for the minimum world coordinates. Fields without the pub keyword are visible only in this module, which is how Rust hides internals.

Plot::new takes the canvas size and two tuples for the ranges. The tuple parameters are destructured right in the argument list. It leaves a 24 pixel margin, computes a scale per axis, and when the equal flag is set it uses the smaller scale for both and centers the plot. map_x and map_y convert world values to canvas pixels, and map_y subtracts from the bottom because canvas y grows downward. plot_h returns the box height.

```mermaid
flowchart LR
A[Plot new] --> B[map_x]
A --> C[map_y]
A --> D[plot_h]
```

## Small helpers
Lines: 71-145

format_tick prints whole numbers without a decimal part, and other values with two decimals and trailing zeros and the dot trimmed. dash_of reads a dash string and returns an optional Dash, using the question mark operator on an Option inside a function that returns Option. f, samples and list are the same JSON reading helpers seen in sibling mappers; list returns a borrowed slice with an explicit lifetime and falls back to an empty slice.

steps produces grid positions from the first multiple of the step at or above the minimum, accumulating by addition like the web loop, and returns an empty vector for a non positive step so the loop cannot run forever. label_every decides how many grid lines to skip between tick labels so labels do not collide; usize::MAX means no labels fit. plot_of reads the range props with defaults of minus ten to ten and the aspect prop, and builds the Plot.

## Grid, ticks, regions and bars
Lines: 147-308

derive_shapes is long and builds a vector of shapes in the web paint order. It first reads every option with a default, then computes the plot and clamps where the axes sit: max and min nest so an axis stays on the edge when zero is out of range.

The grid draws a thin line for each step in both directions. Tick labels use a closure that captures the optional font size and builds a verbatim text shape. Labels are placed at every nth step and skip zero, and the origin gets a single label when zero is inside both ranges.

Regions need samples. A closure clamped keeps points inside the window by clamp and maps them to pixels. The polygon closes either along a reversed second boundary named samples2 or along a baseline built from the first and last x values. The shape is a tinted polygon, with an optional label near its middle. Bars skip entries missing x, width or y1 through let-else and continue, and also skip bars wholly outside the window.

```mermaid
flowchart LR
A[Props] --> B[Plot]
B --> C[Grid lines]
B --> D[Tick labels]
B --> E[Regions]
B --> F[Bars]
```

## Axes, guides and curves
Lines: 310-449

Axes are two lines through the clamped axis positions. Guides are vertical or horizontal lines at a world position, defaulting to dashed through dash_of with or. Guides outside the window are skipped, and labels sit at the top for vertical ones and right aligned for horizontal ones.

Curves are the most involved part. Each curve walks consecutive pairs from windows(2) and builds an SVG style path string. A pair entirely off one side lifts the pen. Two closures, clip and clip_to, interpolate the segment to the window edge by linear interpolation, so a curve leaving the window is clipped at the edge instead of dropped. The string is built with push_str and format, starting with M when the pen is up and L when down. If the string is empty nothing is drawn. Otherwise a bold path shape is pushed and, if curve labels are enabled, a label at the last in range point. The tuple pattern with a boolean true in if let combines the flag and two options in one check.

```mermaid
stateDiagram-v2
[*] --> PenUp
PenUp --> PenDown : segment in range
PenDown --> PenDown : next segment
PenDown --> PenUp : segment out of range
```

## Hops, angles, points and vectors
Lines: 451-589

Hops draw a half ellipse arc above the axis with a small arrowhead polygon whose direction comes from signum of the hop, and an optional label. Angles draw an ellipse arc at a world position, with sweep angles negated because the canvas y axis points down, and place a label at the mid angle using to_radians, sine and cosine.

Points outside the window are dropped, an open style gives an outline fill style, and labels are placed beside them. Vectors draw a bold arrow from a start to start plus the vector, with a label near the tip.

At the end authored shapes from the shapes prop are appended, and a debug_assert checks that every Venn region shape has an inside field. debug_assert is a macro that only runs in debug builds.

## The map function
Lines: 591-618

map reads width and height clamped to at least one, derives the shapes, builds the spec and theme, and calls canvas::render. If a non empty drawables array exists it builds a Projector from the plot axes with Projector::plot, using the world origin in pixels and the two scales, fits the scene, and appends the drawables painted through paint_drawables. The question mark operator propagates a painting error as CanvasSceneError. The result is wrapped in Ok.

```mermaid
sequenceDiagram
participant M as map
participant D as derive_shapes
participant R as render
participant P as paint_drawables
M->>D: props and size
M->>R: spec and theme
M->>P: drawables over the plot
```

## Tests
Lines: 620-900

The test module opens with a sine wave fixture that mirrors the std-math-sinewave behavior at its defaults, built with iterators and the json! macro. The first tests check that drawables paint last at their world cell with the theme tone, that an empty drawables list adds nothing, that the plot box is the canvas minus the margin with exact corner mapping, and that equal aspect uses one scale and is centered.

Further tests count the grid, axis and path shapes for the fixture, switch grid, axes and tick labels off one at a time, check tick formatting and that the origin label appears once, check curve clipping and off window curves, and check that points, vectors, regions, bars, guides, hops and angles derive their marks with the right filtering and angle signs.

## More tests
Lines: 901-978

The last tests cover region closing, where a baseline gives four points and a second boundary gives five, the draw commands for each curve with color, dash and width, and the packet size following the viewport with curves scaling by half. They also cover interactive hit testing with the authored event and shape index, and the series override recoloring a curve to pure red.

## How the crate uses it
Lines: 620-978

The learning module dispatches the math-canvas pattern name to the map function here. Plot is public, so other code in the crate can reuse the same world to canvas mapping. The shape, theme and canvas modules, and the projector and packet types, are defined elsewhere.
