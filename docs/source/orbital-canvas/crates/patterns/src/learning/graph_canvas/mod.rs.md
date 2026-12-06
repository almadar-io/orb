## What this file is for
Lines: 1-85

This file is the Rust twin of the web GraphCanvas component: a node and link graph whose positions come from a port of the d3-force simulation, drawn with the learning Shape painter in the same paint order and under the same auto fit view as the web. It lives in the learning module of the patterns crate and is one of eight pattern mappers.

The imports show what it leans on: fit and theme_for from the canvas module, a Quadtree from the sibling quadtree module, the Shape painter, scene types such as Drag, Emit, Hit, MappedScene and SceneMemory, and packet types from orbital_canvas_base. The constants name label and gravity limits.

The data types are plain structs. Mark is an enum with two variants: Suggested carries nothing and Proposed carries an optional tint, so each variant holds only the data it needs. Node holds the identity, optional label, group and color, a size, an optional badge, an optional mark, an optional given position, the raw JSON, and the mutable simulation state x, y, vx, vy and label width. Edge, Similarity and LayoutOpts are record structs, and View holds the zoom and offsets and is Copy.

```mermaid
classDiagram
Mark <|-- Suggested
Mark <|-- Proposed
Node --> Mark : mark
Graph --> Node : nodes
Graph --> View : view
```

## Parsing and seeded randomness
Lines: 87-259

Small helpers read optional numbers and booleans from JSON. parse_nodes uses filter_map with a let-else: a node without a string id is reported once through gap_once and skipped by returning None. Sizes default to eight when missing, zero or NaN, a mark is read from a kind string with a match, and a given position counts only when both coordinates are non zero. parse_edges and parse_similarity use the question mark operator inside the closure to drop entries missing required fields.

hash_seed is a 32 bit string hash over UTF-16 units using wrapping_mul and rotate_left, which are explicit overflow operations because plain overflow would panic in debug builds. mulberry32 returns impl FnMut, a closure that owns its state a and moves it in with the move keyword; each call advances the generator. truncate_label cuts a label to the character limit with an ellipsis, counting characters and not bytes. edge_stroke maps weight to a stroke width.

Lcg is a tuple struct holding a seed with a jiggle method, d3's tiny random nudge. Link stores two node indices, a rest distance and a bias, and links builds them from raw index triples, counting each node's degree. The dist argument is a generic closure bound by impl Fn, so any callable that maps a weight to a distance works.

```mermaid
flowchart LR
A[hash_seed] --> B[mulberry32]
B --> C[Start position]
D[Lcg jiggle] --> E[Force nudges]
```

## The force simulation
Lines: 261-467

settle runs the d3 simulation synchronously for 300 ticks. It takes the nodes as a mutable slice, plus link sets, charge, radii and gravity goals. The cooling factor alpha decays toward zero each tick. Each tick applies link forces, many body repulsion, collision, and per node gravity toward its goal, then damps velocity and moves positions. Mutable slices let the functions change nodes in place without taking ownership.

link_force pulls linked nodes toward their rest distance, splitting the correction by the bias and nudging with jiggle when two nodes coincide. many_body is Barnes-Hut repulsion over the Quadtree: visit_after summarizes each cell with a strength weighted centroid, matching on the Kind enum with Internal and Leaf variants, and visit then walks the tree for each node, treating a far cell as one body. The traversal closures borrow the tree and the node mutably in turn. collide builds a second quadtree of predicted positions, stores the largest radius in each cell, and pushes overlapping node pairs apart by a share of their radii squared, taking each pair once with the j greater than i test.

```mermaid
flowchart LR
A[settle] --> B[link_force]
A --> C[many_body]
A --> D[collide]
A --> E[Gravity goals]
```

## Placing nodes and the auto fit
Lines: 469-782

A local type alias Rect4 names an array of four floats. sep finds the overlap of two rectangles and returns the axis and depth with the smallest push, or None when they do not overlap. rects_of builds a node's circle rectangle and label rectangle.

layout_nodes is the public entry; it calls layout_nodes_in with a fresh SceneMemory. layout_nodes_in records the settled positions and a laid out flag in the memory after place_nodes, so a node keeps its position across renders. place_nodes takes the previous positions with std::mem::take, which swaps in an empty value and returns the old one without cloning. It decides a full relayout when nothing was laid out yet or fewer than half the nodes were seen before, restores remembered or given positions, and otherwise places nodes by layout name: circular on a ring, grid in rows, or seeded random for force.

When the layout is force and a full relayout is needed, it builds the drawn edge set with a normalized key, picks up to five strongest similarity neighbors per source, assigns group targets on a ring, resolves ids to indices through a HashMap and the question mark operator in a closure, builds link sets, radii and goals, and calls settle. It then runs up to 24 passes of label rectangle cleanup, clamping positions, and finally computes a bounding box and a zoom no larger than one, storing the view in memory.

```mermaid
stateDiagram-v2
[*] --> Seeded
Seeded --> Settled : 300 ticks
Settled --> Cleaned : rectangle passes
Cleaned --> Fitted : bounding box zoom
Fitted --> [*]
```

## Graph and item types
Lines: 784-903

Graph is the resolved structure the painter reads: nodes, edges, proposed edges, groups, label and selection state, opacity and view. Item is an enum of drawn elements: Shape holds a boxed Shape, Dot is a fill only suggestion indicator, and Text is centered text with an explicit weight and optional halo. Boxing the large Shape variant keeps the enum small, since an enum is as large as its biggest variant.

build and build_in read the props, parse nodes and edges, measure each label width with the paint crate's text_width, run the layout against memory, and collect the distinct groups in first seen order. css formats a color as a string the shape painter parses back, and node_color chooses an explicit color, a series tone for the group index, or muted for an ungrouped node in a grouped graph.

## Deriving the drawn items
Lines: 905-1107

line_shape and ring are small constructors that set line width directly on a Shape. derive_items is the central function. It reads theme strokes with an array destructuring pattern, builds the guide, accent and ink colors, and loops in web paint order: edges with optional labels at their midpoint, then dashed proposed edges, then nodes. Each node gets a circle whose stroke depends on its mark and selection state, chosen by a match on a tuple of an option and a bool. Suggested marks add a ring and a dot, proposed marks add a tinted ring, labels are truncated and drawn centered, a selected label becomes a bold item with a halo, and a badge above one draws a disc and a count. badge_geometry computes the badge position and clamped radius.

```mermaid
flowchart LR
A[Edges] --> B[Proposed edges]
B --> C[Node circles]
C --> D[Marks]
D --> E[Labels]
E --> F[Badges]
```

## Hits, tooltip and view helpers
Lines: 1109-1305

node_payload clones the raw node JSON and overwrites its position and velocity. Handlers holds the four optional event names. rect_around maps a circle to a rectangle in packet coordinates through the transform. hits builds the tap regions from the topmost node down using a reverse iterator: a mark click handler takes priority over the node handlers, and the badge region is the overlap of the badge and the node body.

label_tooltip draws a full label tooltip for a truncated label on a press, wrapping words into lines by measured width with last_mut, then a rounded rectangle and one text command per line. composed combines the view fit transform with the graph view. dot_command builds an arc path. apply_gestures applies queued pan, pinch zoom and view commands from the scene memory, clamping zoom between 0.3 and 3 and keeping the pinch focus still, and take swaps each pending slot with its empty value.

## The map functions
Lines: 1277-1493

map wraps map_with with a default memory. map_with builds the theme and graph, fits the scene, applies gestures when interactive, and starts the draw commands with a Clear. It reports once that the title, zoom buttons, legend and loading states belong to the host, and for a loading, error or empty graph it returns a blank scene early.

Otherwise it paints each Item through a match: shapes use the painter, dots use dot_command, and text items are transformed and scaled with an optional halo built from then. It resolves a pending press to the topmost node, draws the tooltip, then builds the hit list, drag records for each node, and double click hits. The final MappedScene sets pannable to the interactive flag and fills the rest by default. The tests module is a separate file declared at the end with cfg(test).

The rest of the crate calls map or map_with through the learning module, with the renderer passing its SceneMemory so the layout and view persist between frames. Several functions here, such as layout_nodes, hash_seed and edge_stroke, are public so tests and other mappers can use them; the Quadtree, Shape painter and SceneMemory are defined elsewhere.
