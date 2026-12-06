## What this file is for
Lines: 1-54

This file maps the graph-view pattern to a drawable scene. It is the Rust twin of a TypeScript component named GraphView: nodes and edges are laid out by the force simulation or a static flow, tree or radial layout, drawn as circles and lines under the web's zoom-to-fit view box. A tap runs the hover callback and then the click callback, as the web touch path does. It lives in the diagram module of the patterns crate.

It imports drawing helpers from the sibling draw module, the layout functions and LayoutMode and Point from graph_layout, Emit and MappedScene from the scene module, TextAlign and Xf from the base crate, CanvasSceneError from the map crate, and json and Value from serde_json. Five consts hold defaults: node size 8, default node and edge colors as CSS variable strings, a zoom pad of 60 and a series count of 8. GNode and GEdge are private structs. A node holds an id, an optional label, a color string, a size, an optional group and a Point. An edge holds source and target indices and optional color and label. opt_string reads a non-empty string field as an Option of String, and node_payload builds the JSON value sent with an event using the json macro and indexed assignment.

```mermaid
flowchart LR
A[Props JSON] --> B[map]
B --> C[graph_layout]
B --> D[Pen]
D --> E[MappedScene]
```

## Reading the props
Lines: 56-122

map takes the props value and an optional viewport and returns a Result of MappedScene or CanvasSceneError. It reads width and height with defaults, builds a frame and a Pen, and clears to the theme ground. Nodes come from the nodes array through a chain of Option combinators, falling back to an empty vector with unwrap_or_default. If there are no ids, it draws the text No graph data and returns early.

Groups are collected in first-seen order into a vector. Edges become tuples of source, target, color and label, using the question mark operator inside a closure that returns Some, so an edge missing a source or target is dropped. A layout string is parsed with and_then and defaults to Force. Points come from force_layout for Force, or from static_layout otherwise.

## Building nodes and edges
Lines: 124-163

Raw nodes with an id are zipped with the computed points. For each one, the color comes from an authored value, else the series color of its group index modulo eight using format, else the default, chained with or_else and unwrap_or_else closures so the fallbacks run only when needed. A node's size is read with map_or. Edges are converted with filter_map and keep only those whose source and target ids are found among the nodes, found with position. Unknown endpoints are therefore skipped.

## Zoom to fit
Lines: 165-205

When zoomToFit is true, which is the default, four folds over the nodes find the minimum and maximum x and y, starting from infinity and negative infinity, and the view box adds a padding. The inner scale is the smaller of the width and height ratios, and the inner transform centers the box. The final transform composes the outer frame transform with the inner one by multiplying scales and offsetting origins. Xf is a plain struct with a scale and two offsets, defined in the base crate.

```mermaid
flowchart LR
A[Node bounds] --> B[View box]
B --> C[Inner Xf]
C --> D[Pen transform]
```

## Drawing edges and nodes
Lines: 207-291

Edges are drawn first as lines with an alpha of 0.8. Static layouts are directed, so a triangular arrowhead is built at the target end from three points rotated by the edge angle through sin_cos. The helper at is a closure borrowing the target and the rotation. Edge labels sit at the midpoint when labels are shown.

Nodes are drawn next as filled circles with optional labels below. The tap_event closure reads the hover and click event names. For each node an Emit value is built for every present callback, using an array of references, into_iter, flatten and map, which drops the None values and keeps hover before click. pen.hit then registers a hit rectangle with those emits, so a tap fires them in order. finish returns the scene.

## Tests and use
Lines: 293-463

A fixture builds a learning diagram with grouped nodes, one literal amber color and one edge label. The tests check circle colors and sizes, that a tap emits NODE_HOVER and then NODE_CLICK with the node payload, that a miss or an absent callback emits nothing, that static layouts draw two arrowheads while force draws none, that zoom and labels change the output, and that the empty message and unknown edge endpoints behave. Code that calls map by pattern name is defined elsewhere in the crate.
