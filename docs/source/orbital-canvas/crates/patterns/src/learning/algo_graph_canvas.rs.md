## What this file is for
Lines: 1-67
This file is the Rust port of the AlgoGraphCanvas component of the web UI. It takes props that describe nodes and edges, places them with one of four deterministic layouts, turns them into LearningShape values, and hands them to the shared canvas renderer. It sits in the learning module of the patterns crate next to canvas and shape, which it imports.

The data types come first. Badge, Node and Edge are private structs that derive Deserialize and carry the serde default attribute, so any missing field takes its Default value and nearly every optional field is an Option. Deriving a trait with a derive attribute asks the compiler to generate the implementation. The type alias Positions names a map from node id to an x, y pair.

parse_list is generic over T with the bound T: for<'de> Deserialize<'de>. That higher-ranked lifetime bound says T can be deserialized from data of any lifetime, which is what a function needs when it builds owned values from a borrowed JSON value. Each array entry is parsed on its own; one that fails is reported through gap_once and skipped, so one bad node never blanks the graph. filter_map with a match inside the closure expresses this.

```mermaid
flowchart LR
A[props] --> B[parse_list]
B --> C[Node]
B --> D[Edge]
B --> E[gap_once]
```

## State colors and layouts
Lines: 69-307
node_state_color and edge_state_color map a state name to a theme tone with a match on a string, returning Option of a static str. The static lifetime is right here because the answers are string literals. An unknown state returns None, and callers then use no color.

layout_circle spreads nodes on a circle, starting at the top by subtracting a quarter turn, with a radius derived from the smaller half of the box. layout_tree builds a breadth-first spanning forest. It collects children per node into HashMap values keyed by borrowed str, picks a primary root from the root prop or the first node with no incoming edge, and runs a bfs_from closure that mutates the visited, depth and tree_children maps. That closure captures those maps by mutable reference, which is why they cannot be used elsewhere while the closure is alive. Every remaining unvisited node becomes another root, so cycles and disconnected parts still terminate.

assign_x_slot is recursive: a leaf takes the next slot, and a parent takes the average of its children, so parents center over children. Slots and depths are then turned into pixel positions with a column width and a row height.

layout_layered is a topological layering. It counts incoming edges, starts a queue with nodes that have none, and lets each node take one more than its deepest parent. Nodes left in a cycle never reach zero, so they are parked one layer past the rest. Nodes are grouped by layer and spread down the height.

```mermaid
flowchart LR
A[compute_positions] --> B[layout_circle]
A --> C[layout_tree]
A --> D[layout_layered]
C --> E[assign_x_slot]
A --> F[manual x and y]
```

## Deriving shapes
Lines: 306-498
compute_positions chooses a layout by matching the layout string. Any other value falls to manual, which reads x and y from each node. js_number_text prints a whole number without a decimal point, as the web would, so a weight of 7 becomes the text 7.

EdgeGeom and NodeGeom are small private structs. NodeGeom holds a reference to its Node and so has the lifetime parameter a, which ties it to the node list it borrows from.

derive_shapes is the main public function. It returns shapes in the order the web draws them: edges, edge labels, node circles, badge pills, badge texts, node labels and finally the shapes authored in the props. Edges are shortened by each node's radius along the unit vector between the two centers, and a tiny floor on the distance avoids dividing by zero. Edge labels sit ten pixels along the perpendicular. let-else statements skip edges that refer to missing nodes. Badge width is clamped between 18 and 42 by counting UTF-16 units, matching how JavaScript counts string length. Shape builders are chained with a fluent style such as Shape::circle followed by id, fill_style and stroke_weight, each method taking and returning the value.

```mermaid
flowchart LR
A[derive_shapes] --> B[EdgeGeom]
A --> C[NodeGeom]
B --> D[arrows and lines]
C --> E[circles and labels]
A --> F[authored shapes]
```

## The map function and tap events
Lines: 500-542
map builds a CanvasSpec from the props with default size 600 by 400, replaces its shapes with the derived ones, and renders through canvas::render with the theme. If an onNodeClick event is authored, it adds one more emit to each node circle's hit region.

The code pairs scene hits with shapes through zip, after filtering the shapes to those that have bounds, because only shapes with bounds make hit regions. For each circle with an id it finds the node, builds a payload with id, index and optional label, and inserts an Emit at position zero of the hit's emits. Inserting first means the node event is delivered before the generic shape event. The pattern let (ShapeType::Circle, Some(id)) = ... else continue destructures a tuple and skips everything else.

## Tests for layouts and shapes
Lines: 544-840
Test helpers build the scenes used by real behaviors: bfs_scene mirrors the std-algo-bfs defaults, tree_scene mirrors std-learn-tree, and topo_scene mirrors std-algo-toposort. The helper of filters shapes by type and near compares floats with a tolerance.

The tests check the circle layout puts the first node at the top of a ring of radius 110, that state names pick tones and edges end at the node rim, that tree edges are muted while default edges are ink, and that labels sit below the circle. Tree tests check exact positions, that the root prop changes layout, and that a cycle terminates with five circles. The layered tests check column and row positions, and that cycle nodes sit one layer past the DAG. Badge tests check the pill size, tones, that empty text draws nothing and that long text caps at 42 pixels. Manual layout uses authored x and y, and the weight becomes the edge label. Authored shapes are appended after derived ones.

```mermaid
sequenceDiagram
participant T as Test
participant D as derive_shapes
participant S as Shape list
T->>D: scene props and size
D->>S: shapes in web order
T->>S: filter by ShapeType
```

## Tests for taps and painting
Lines: 842-931
A small interactive helper sets the interactive prop. The tap tests check a node tap emits the node event first and the shape event second, with the payload shapes the web uses, including an index of 14 because 7 edges and 7 labels precede the first circle. Without onNodeClick only the shape event is emitted, and with only onNodeClick non-node shapes emit nothing. A graph that is not interactive has no hit regions, and fitting to a smaller viewport keeps the node taps working.

The last test collects the Arc paths that are both filled and stroked and checks there are seven, that their stroke colors match the theme tones for highlight and ink, and that the tint fill is translucent.

## How the crate uses this file
Lines: 931-931
The learning module registers algo-graph-canvas through the map function, and derive_shapes is public so other code can reuse the layouts; the registration is not in this file. The file depends on canvas for CanvasSpec, render and theme_for, on shape for Shape, parse_shapes and bounds, and on the base crates for gap_once and the packet types.
