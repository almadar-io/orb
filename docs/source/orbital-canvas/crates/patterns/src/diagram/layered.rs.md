## What this file is for
Lines: 1-62
This module is a layered, Sugiyama-style graph layout used to draw state machines and mermaid flowcharts. The web drew these with the ELK library, which has no Rust build here, so this file recomputes the same kind of layout deterministically. The header names the steps: cycle breaking by depth first search, longest-path layers, dummy chains for long edges, barycenter ordering, isotonic y placement and orthogonal routing with a label slot per edge. Coordinates differ from ELK, but the structure is the same: flow runs left to right, labels sit on their edges and back edges loop over the top.

It sits in the diagram module of the patterns crate and uses only HashSet from the standard library. It is pure computation with no drawing.

## Input and output types
Lines: 11-55
Rect holds four floats. NodeIn gives a node size and an initial flag. EdgeIn names two node indices and the size of its label. Metrics holds node spacing, layer spacing and an rtl flag. EdgeOut carries a polyline of points, a label rectangle and two booleans for self loops and backward edges. Layout collects node rectangles, edges and total size.

All derive Debug and Clone, and the small ones also Copy and PartialEq. Because edges refer to nodes by index in a slice, the data needs no references or lifetimes and can be cloned freely. A block of constants after the types sets padding and rise values in pixels.

```mermaid
classDiagram
Layout --> Rect : nodes
Layout --> EdgeOut : edges
EdgeOut --> Rect : label
NodeIn --> Metrics : spacing
EdgeIn --> NodeIn : from to
```

## Ordering, cycles and isotonic fit
Lines: 64-158
flow_order does a breadth first search with a VecDeque, starting from the initial nodes, then appends unseen nodes in declaration order. The loop uses while let Some on pop_front, a common Rust idiom to drain a queue.

back_edges finds edges that close a cycle. It has a nested function visit that does recursive depth first search with a colour state per node: zero for new, one for on the stack, two for done. Meeting a node in state one means a back edge. A nested function cannot capture outer variables, so everything is passed as parameters, including a mutable slice and a mutable HashSet. It also marks edges that enter an initial node.

isotonic solves a small least squares problem with the pool adjacent violators method: given wanted positions and minimum separations, it returns positions that keep the order and spacing yet move as little as possible. It subtracts the cumulative separations, merges blocks whose averages are out of order, and adds the offsets back.

## The layout function: layers and ordering
Lines: 160-298
Item is a private struct for either a real node or a dummy, where real is an Option of an index. Chain records the items along one edge. layout starts by returning an empty Layout for no nodes. It computes the flow order and a rank, the back edges and the forward edges as a filtered range collected into a Vec.

Layers come from longest path assignment: a loop pushes each target to at least one layer after its source until nothing changes. Long edges get dummy items in every skipped layer, so every wire spans one layer at a time. Columns are seeded by rank, and eight sweeps of barycenter ordering alternate down and up. Each sweep sorts a column by the average position of neighbours. The sort uses partial_cmp with a fallback to Equal because floats are not totally ordered. A closure named reindex takes the columns and a mutable position vector as parameters.

## Coordinates and routing
Lines: 300-522
Gaps between layers grow to fit label widths and the tracks of crossing edges. Column x values come from widths plus gaps. Initial y values stack nodes, then ten sweeps call isotonic per column, pulling each item toward the average y of its neighbours while keeping separation. A closure sep picks the gap by whether each side is real or a dummy.

Ports spread the ends of edges along the east and west sides of a node, ordered by the other end. The closure port_y takes a trait object, dyn Fn, as a key function, which allows different closures behind one reference type. Label slots are placed in the first gap of each edge by another isotonic pass. Then each chain turns into points: for the first segment an orthogonal path through the label slot, for later segments a vertical jog at a middle x spaced by track. The points are tidied before storing.

```mermaid
flowchart LR
A[flow_order] --> B[back_edges]
B --> C[layers]
C --> D[barycenter sweeps]
D --> E[isotonic y]
E --> F[route edges]
```

## Loops, back edges and normalising
Lines: 524-679
Self loops are drawn as a small rectangle above the node, with the label above that, and each extra loop on the same node rises higher. Back edges run along tracks above everything, offset per edge, flagged is_backward. The edge list was a vector of Option so each slot can be filled in any order; unwrap_or fills missing ones with an empty edge.

A closure named grow takes a mutable borrow of four bounds and updates them. The layout then shifts all rectangles and points so the minimum is at zero and, for right to left, mirrors every x. tidy removes repeated and collinear points with an is_some_and test and a while loop that pops the previous point when three points lie on one axis.

## Compound boxes
Lines: 681-868
A second part of the file lays out nested boxes. PACK_GAP and PACK_ASPECT are public constants. MachineIn holds a trait's states and transitions. BoxIn describes a leaf of fixed size, a container or a machine, with recursive children in a Vec of itself, which is allowed because Vec stores on the heap. BoxOut, Compound and a private Sized struct hold the results.

pack does row-major shelf packing toward a target aspect. measure recurses over children, packs them and, for a machine box, calls layout and puts child boxes to the right of the states. place takes the Sized by value, which moves its parts, then recurses with zip over children, offsets and boxes. compound is the public entry. shift_layout and shift move a box with everything inside it, using mutable references.

```mermaid
flowchart LR
A[compound] --> B[measure]
B --> C[pack]
B --> D[layout]
A --> E[place]
E --> F[shift_layout]
```

## Tests for single layouts
Lines: 870-1019
The tests module defines a metrics constant and small builders for nodes and edges. The tests check that a chain flows left to right on one row with straight two point wires and honours layer spacing, that a back edge runs above all nodes, that a self loop rises above its node and a fork stacks its targets apart, that labels in one gap never overlap, that a long edge passes the middle layer, and that right to left mirrors the layout and empty input is safe.

## Isotonic and compound tests, and crate use
Lines: 1020-1155
Further tests check that isotonic placement spreads a tight trio symmetrically and leaves a spread pair alone. Compound tests build leaf and container boxes with helper functions and a containment helper. They check sizing by children plus padding and head, that a machine box holds states and children side by side, that twelve leaves pack in row-major order deterministically, that a single leaf keeps its size and empty input is safe, and that shift moves children and inner layout together.

Outside this file, the mermaid module imports layout, NodeIn, EdgeIn and Metrics, and the state machine module is the other consumer. The compound types serve box-in-box diagrams; the callers of compound are defined elsewhere.
