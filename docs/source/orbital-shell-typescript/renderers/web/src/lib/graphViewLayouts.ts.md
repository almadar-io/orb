## What this file is for
Lines: 1-28
This file computes deterministic static layouts for the GraphView component: flow, tree and radial. The header says it is pure layout math with no rendering, no randomness and no wall-clock time, so the same input always gives the same points. The force layout is a fourth mode handled elsewhere.

GraphViewLayout is a union of four mode names. GraphLayoutInput has node ids in input order, which also serves as the tie-break key, a readonly array of edges with source and target, the canvas width and height, and an optional margin whose default is forty pixels. LayoutPoint has an id and coordinates. GraphAdjacency has two Maps from a node id to lists of neighbor ids, one for outgoing and one for incoming edges.

## Adjacency, roots and layers
Lines: 29-83
buildAdjacency creates the two maps with an empty list for every node and then adds each edge, ignoring edges that mention an unknown id. It uses optional chaining on get so a missing key is harmless. findRoots returns nodes with no incoming edges, in input order, and returns an empty array for a pure cycle.

assignLayers does longest-path layering. Every node starts at layer zero. A recursive arrow function, visit, marks the node on a stack, walks its outgoing neighbors, raises a neighbor's layer when the path through this node is longer, recurses, and removes the node from the stack. A neighbor already on the stack is a back edge from a cycle and is skipped, which keeps the recursion finite. Nodes not reached from any root stay at layer zero.

```mermaid
flowchart LR
A[nodeIds and edges] --> B[buildAdjacency]
B --> C[findRoots]
B --> D[assignLayers]
C --> D
```

## Ordering helpers
Lines: 84-198
computeVisitOrder gives each node a pre-order depth first index from the roots and appends unreached nodes in input order. bfsDepthAndOrder does a multi-source breadth first search with an array used as a queue and a head index, so removing from the front costs nothing; it returns depth and discovery order maps. edgeWalkOrder follows out-edges from the first unvisited node and restarts when it hits a dead end.

groupByTier buckets nodes into arrays by tier. distributeAxis divides an interval into equal slots and returns each slot's midpoint. orderByParentPositionThenInput computes each node's average parent position, using Number.POSITIVE_INFINITY when it has no placed parents, and sorts by that and then by input index, with a comparator returning a number. The filter with a type predicate removes undefined values.

## The three layouts
Lines: 199-323
layoutFlow places layers as columns and spreads each layer along y, ordering by the parents' positions so edges tend not to cross. layoutTree places layers as rows. When no root exists it uses the first node as the root, and it orders each row by visit order. layoutRadial handles two cases. With no roots it puts nodes on one circle in edge walk order. With roots, it builds a radial tree: each node's parent is the earliest visited in-neighbor one ring closer, a recursive weigh function counts leaves, and a recursive place function gives each child a share of its parent's angular sector in proportion to its weight. The root ring is at the center when there is exactly one root. The results are returned in input order with a cast to LayoutPoint, a claim that every id was placed.

```mermaid
flowchart LR
A[layoutFlow] --> D[LayoutPoint list]
B[layoutTree] --> D
C[layoutRadial] --> D
```

## Entry point and use
Lines: 324-341
computeStaticLayout takes a mode typed as Exclude of GraphViewLayout and force, so the compiler rejects the force mode here. It returns an empty list for no nodes and the center point for one node. Otherwise it builds adjacency and roots and dispatches by mode. The GraphView component, defined elsewhere, calls this function when its layout prop is not force.
