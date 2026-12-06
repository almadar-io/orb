## What this file is for
Lines: 1-57
This module is the Rust port of the two dimensional path of the BiologyCanvas web component. It turns props describing bands, compartments, a DNA helix, edges, nodes and stage chips into LearningShape values in canvas pixels, and the shared canvas module draws them. The 3D mode is a three.js scene in the web version and is refused here. The module sits in the learning part of the patterns crate and has a child module named tests.

NODE_RADIUS is the default node size. The helpers list, num and text read dynamic JSON through serde_json Value: list returns a slice with an explicit lifetime a tied to the props, and returns an empty slice when the key is absent. label wraps text and drops empty strings, because in JavaScript an empty label is falsy and draws nothing. series_tone asks DiagramTheme for the tone of the i-th series. stage_fill, stage_text and unit are tiny functions: two matches on a state string returning static strs, and a unit vector with a floor on the length to avoid division by zero.

## Bands and compartments
Lines: 59-110
push_bands and every other push function share one shape: they take the props and append to a mutable Vec of Shape. Taking an out parameter by mutable reference means every part adds to the same list without copying.

push_bands divides the height equally among the bands, draws a translucent tinted rectangle for each, and an optional small label. The color falls back to a series tone chosen by index.

push_compartments draws ellipses with a fill, an optional lineWidth and an optional dash style. A match on an Option of a string chooses between Some of Dash::Dashed, Dash::Dotted or None. If lineWidth is present it is set directly, otherwise the normal stroke weight applies, which the match on Option expresses. A label is placed near the top of the ellipse.

## The helix
Lines: 112-216
push_helix draws a DNA ladder. A let-else returns early when the helix prop is absent or not an object. It reads the geometry with defaults derived from the canvas size, and the colors for the two strands and the rungs.

A struct named Geom is declared inside the function. Items declared inside a function body are private to it, and the struct holds a lifetime a because it borrows the rung JSON. The geometry of each rung is computed with an enumerate and map. The fork prop makes the left part of the helix unzipped: rungs before the fork point get a wider separation, so the strands diverge.

The strands are drawn by iterating over pairs of neighbours with windows of size two, once for each color and direction. Each rung is a vertical line when paired, or two short stubs when unpaired, with optional a and b base letters. A new rung state picks the accent color through a closure passed to unwrap_or_else.

```mermaid
flowchart LR
A[push_helix] --> B[Geom list]
B --> C[strands]
B --> D[paired rungs]
B --> E[unpaired stubs]
```

## Edges and nodes
Lines: 218-294
push_edges looks up nodes by id with a closure named find, and a closure named xy that reads a position. For each edge, a let-else with a tuple of two Options skips edges whose endpoints are not found. A directed edge becomes an arrow shortened by each node's radius along the unit vector, and an undirected one becomes a plain line. A label sits near the midpoint.

push_nodes draws a tinted circle per node, with the id set so hit tests can find it. A muted state lowers the opacity, and a highlight state adds a second ring of a larger radius. Labels go below the circle. Because Shape methods take and return self by value, the code reassigns the variable, as in circle = circle.opacity(0.35).

## Stages and the public functions
Lines: 296-412
js_len counts UTF-16 code units to match JavaScript string length, which is used to size chips.

push_stages draws the stage chips in one of two styles. In the ring style, chips are spread on a circle starting at the top, joined by arrows trimmed at each end, and each chip is a rectangle whose width depends on the label length clamped between 26 and 84. In the default strip style, chips are laid in a row along the bottom with arrows between them. Both use windows over a Vec of points, and zip to pair a stage with its position.

derive_shapes calls each push function in paint order, appends the authored shapes, and uses debug_assert to check no Venn region shapes are produced, which only costs anything in debug builds. map refuses mode 3d by returning CanvasSceneError::UnsupportedMode, then clamps width and height to at least one, derives shapes, builds the CanvasSpec and renders.

```mermaid
flowchart LR
A[map] --> B[derive_shapes]
B --> C[push_bands]
B --> D[push_helix]
B --> E[push_stages]
A --> F[canvas render]
```

## How the crate uses this file
Lines: 415-415
The learning module exposes biology-canvas through map, and derive_shapes is public for callers that want the shapes. The registration lives elsewhere. The file uses canvas for CanvasSpec, render and theme_for, shape for Shape, Align, Dash, ShapeType and parse_shapes, and theme for DiagramTheme. Its tests are in the sibling tests.rs file.
