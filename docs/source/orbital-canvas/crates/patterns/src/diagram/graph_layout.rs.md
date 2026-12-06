## What this file is for
Lines: 1-36

This file computes node positions for the graph-view pattern. It is a line-by-line Rust port of a TypeScript layout module, plus the force simulation the web component runs for its default layout, with the random jitter removed so a scene is stable. It sits in the diagram module of the patterns crate and uses only HashMap and HashSet from the standard library.

LayoutMode is a Copy enum with four variants: Force, Flow, Tree and Radial. Its parse method turns a string into an Option of the enum with a match, returning None for unknown text. Point is a plain struct of two f32 values. Adjacency is a private struct holding two vectors of vectors of indices, out for outgoing neighbors and inc for incoming ones, so the graph is stored by index rather than by string id.

## Building the graph
Lines: 38-170

build_adjacency maps each id to its index in a HashMap keyed by borrowed string slices, then walks the edge pairs. The if let on a tuple of two Options skips an edge whose endpoint is unknown. find_roots returns nodes with no incoming edge using a filter on a range.

assign_layers sets each node's layer to the longest path from a root. It defines an inner function visit that recurses depth first and carries a mutable layer vector and a HashSet of nodes on the current stack, which stops it looping on a cycle. The mutable references are passed through the recursion, so only one owner changes the data at a time.

compute_visit_order numbers nodes in depth first order and then appends unreached nodes. The vector of Option values starts as None, and unwrap_or turns it into plain numbers at the end. bfs_depth_and_order does the same breadth first with a Vec used as a queue and a head index. edge_walk_order walks a chain of unvisited successors from each start, using a while let loop, for graphs with no roots. group_by_tier buckets node indices by a tier number. distribute_axis spreads count evenly spaced values between two bounds.

```mermaid
flowchart LR
A[build_adjacency] --> B[find_roots]
B --> C[assign_layers]
C --> D[group_by_tier]
D --> E[distribute_axis]
```

## Ordering within a layer
Lines: 182-210

order_by_parent_position sorts the nodes of one layer by the average position of their already placed parents. Parents are read from a HashMap, filter_map drops missing ones, and a node with no placed parent gets infinity so it sorts last. The sort closure compares the float with partial_cmp, which returns an Option because floats can be NaN, and breaks ties by index. That makes the order stable and deterministic.

## The three static layouts
Lines: 212-286

layout_flow places layers left to right and spreads each layer's nodes top to bottom in parent order. layout_tree stacks tiers top down, orders each by the depth first visit order with sort_by_key, and falls back to the first node as the root when no roots exist. layout_radial puts roots at the center and rings at radii growing with depth, with angles that divide the full TAU turn evenly. With no roots it walks the edges and places everything on one ring. All three take the node count, adjacency, roots, size and a margin, and return a vector of Point.

```mermaid
flowchart LR
A[Adjacency] --> B[layout_flow]
A --> C[layout_tree]
A --> D[layout_radial]
```

## Entry points and force simulation
Lines: 288-381

static_layout is the public function. It returns an empty vector for no nodes and the center point for one node, using early return inside a match. Otherwise it builds adjacency and roots and matches on the mode. The Force arm is unreachable, because force is a different function, and the unreachable macro panics with a message if it is ever hit.

force_layout runs a fixed 120 iterations. Nodes start on a ring of radius thirty percent of the smaller side. Each iteration sums pairwise repulsion, with force 800 divided by distance squared, spring forces along edges with rest length 100, and a weak pull toward the center. Velocity is damped by 0.85 and positions are clamped to a 40 pixel wall margin using the clamp method. A distance of zero is replaced by one to avoid dividing by zero. Index loops are used because forces for two nodes are updated at once.

## Tests and use
Lines: 383-496

Helper functions build id and edge lists from string slices. The tests check that flow layers by the longest path, tree tiers are stacked and a pure cycle roots at the first node, radial puts roots at the center and cycles on the outer ring, empty and single node graphs and unknown edge ids are safe, and force is deterministic, stays inside the margin and keeps linked nodes near 100 pixels.

The graph_view file in the same module calls static_layout and force_layout and turns each Point into a drawn node.
