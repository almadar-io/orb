## What this file is for
Lines: 1-83
This file maps the decorative svg atoms of the web UI library onto canvas scenes. Each atom draws one small set of shapes inside its own width and height viewBox. It sits in the diagram module of the patterns crate and shares the Pen drawing helper, the frame function and the props readers with its siblings.

The public constant ATOMS is a static slice of twelve pattern names, from svg-branch to svg-stack. A const with a slice type of static strings is a compile-time table with no allocation. The private extent function chooses the default viewBox per pattern with a match on the name, and svg-stack reads svgWidth and svgHeight because its plain width and height mean something else.

The public map function is the single entry point. It builds a theme, a frame and a Pen, clears the ground, resolves the color prop to a paint, applies the opacity prop through with_alpha, and dispatches by pattern name to one drawer function per atom. The last match arm calls unreachable with a message, which expresses that ATOMS is the only way a name can reach this function. Returning Ok with the finished scene closes the function; the Result type exists only because the sibling map functions share the signature.

```mermaid
flowchart LR
A[map] --> B[extent]
A --> C[Pen]
A --> D[12 drawers]
C --> E[MappedScene]
```

## Lines, flows and motion
Lines: 85-214
The branch drawer reads its geometry from props with defaults and draws one of three variants: a closed diamond, a fork that fans out from a junction, or a merge that fans in. A small closure named frac spreads branch ends evenly, and Pen::cubic_points turns a cubic curve into a polyline. A closure in Rust is an anonymous function that can capture variables from the surrounding scope, here branches.

The connection drawer draws a solid line, or a dashed one when the variant is not solid. The animated variant is wrapped in pen.animated with a Motion built by flow_dash. flow_dash is a one second linear animation with two Keyframe values that move the dash offset from 14 to 0, one full dash period of 8 plus 6. The comment names the web CSS class it mirrors.

flow_points parses the points prop, using Option and the question mark inside a filter_map closure so malformed pairs are skipped, and falls back to three default points. flow draws the polyline, optionally animated, and then computes an arrowhead at the end by rotating three points with sin_cos.

```mermaid
flowchart LR
A[connection] --> B[flow_dash]
C[flow] --> B
C --> D[flow_points]
B --> E[Motion]
```

## Shapes: grid, lobe, mesh, node, pulse, ring
Lines: 216-414
grid draws rows by cols dots, and the indices listed in highlights are larger and fully opaque while the rest sit at 0.4 alpha. lobe draws pairs of rotated ellipses in up to three shells, with the shell count clamped. mesh places nodes on a circle with the TAU constant, builds every pair of nodes as a Vec of index tuples, and draws the first share of them set by connectionDensity. Taking from an iterator with into_iter and take is how the share is applied.

node draws a filled, stroked or pulse circle with an optional label. The pulse variant adds an outer ring that animates scale and opacity with an ease-out motion over two seconds. pulse draws a number of concentric rings, each with its own expanding animation, staggered by 600 milliseconds with the delayed method, plus a core dot. The comment explains that the first opacity keyframe is the inverse of the ring opacity so the rest frame keeps the static look.

ring draws a solid, dashed or glow circle. The glow is twelve nested fading discs from a local const STEPS, and a label is placed above the ring.

```mermaid
flowchart LR
A[node] --> B[Motion]
C[pulse] --> B
B --> D[Keyframe]
C --> E[delayed]
```

## Shield, stack and morph
Lines: 416-616
SHIELD is a constant array of six arrays of three points, the control points of a shield outline in a 30 by 36 box. shield maps each point through a closure that scales and offsets it, extends a Vec with the cubic points of each segment, and closes the polyline. The filled and check variants use matches! to fill the shape, and check adds a second stroke in the ground color for the tick.

stack draws two to four rounded rectangles offset like layers, with alpha growing toward the front layer and optional labels. The layer count is clamped with clamp and cast to usize.

The morph atom is built from four small helpers: arrow draws a dashed shaft with a filled head, text_lines draws three bars, code_brackets draws two chevron pairs, and app_rect draws a window outline. morph matches the variant string to compose text-to-code, code-to-app, or a generic circle to square. Splitting drawing into small private functions that take the Pen by mutable reference is the way the file shares code without any shared state.

## Tests for the shapes
Lines: 618-844
The tests use a cmds helper that runs map and returns draw commands, and a paths helper that extracts Path commands into a tuple of segments, fill and stroke. A type alias PathView with a lifetime names that tuple. Tests check the color prop resolves a var token, a literal color or the default, and that opacity scales alpha.

Further tests check ring variants and the label position, branch curve counts and the closed diamond, dash patterns for connection and flow, the dot count and highlight size in grid, the clamp on lobe shells, the density rule in mesh, and the path count for node and pulse variants. Many of these end with a control that removes the input and checks the opposite result.

## Tests for motion and viewBoxes
Lines: 845-1059
The motion tests check that an animated flow and connection declare exactly one animation of 1000 milliseconds with a linear easing, covering only the line, and that a pulse node declares an ease-out animation of 2000 milliseconds. Turning motion off in the theme removes the animation and leaves the same rest frame. A let-else with a slice pattern pulls the single animation out of the list.

svg-pulse tests check the stagger delays 0, 600 and 1200, that frame zero differs from frame half a period, and that reduced motion holds one frame. One test rasterizes frames through the paint crate to compare pixels. The last tests check shield and stack counts and that each atom reports its own viewBox, including the svgWidth difference for stack.

```mermaid
sequenceDiagram
participant T as Test
participant M as map
participant P as packet
T->>M: pattern and props
M->>P: scene
T->>P: resolved at time t
P->>T: frame
```

## How the crate uses this file
Lines: 1059-1059
The patterns crate lists these atoms through ATOMS and calls map with a pattern name; the code that does that lookup is in the parent module and is not in this file. The file depends on Pen, Ink, Motion, frame and with_alpha from the draw module, props_f32 and props_str from the parent, and theme_for from the learning canvas.
