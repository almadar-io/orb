## What this file is for
Lines: 1-63
This module is a port of the d3-quadtree library, operation for operation, so that the graph canvas forces built on it visit nodes in the same order as d3 and therefore produce the same jiggle. It lives in the learning folder of the patterns crate and is a plain data structure with no rendering in it.

The tree is stored in an arena: a Vec of Quad values, with children and links referred to by usize index rather than by pointer. This is the usual Rust answer to a tree whose nodes need to point at each other, because indexes sidestep ownership and borrowing problems that boxed nodes would create. The enum Kind has two variants: Internal holds an array of four optional child indexes, and Leaf holds a data index plus an optional next index that chains coincident points. Each Quad also carries value, x and y fields, which forces fill in during a bottom-up pass, just as d3 hangs them on the node object.

The Quadtree struct owns the quads, the root index and four private extent fields. The build function takes a slice of coordinate pairs, scans for the extent while skipping NaN, returns an empty tree when no point is valid, calls cover on the two extreme corners and then adds each point in order.

```mermaid
flowchart LR
A[points] --> B[build]
B --> C[cover]
B --> D[add]
C --> E[Quadtree]
D --> E
```

## Growing and filling the tree
Lines: 64-214
The small helpers push, internal and set_child create nodes and wire children. Pushing returns the new index, and set_child uses an if-let on a mutable borrow of the parent's kind so it only writes when the parent really is Internal.

The cover method grows the square so a point fits. If the extent is still NaN it seeds a unit square from the floor of the point. Otherwise it loops while the point lies outside, picks the quadrant index from two comparisons turned into bits with usize::from on a bool, wraps the old root in a new internal parent, doubles the size and moves a corner with a match on the quadrant. The match with an underscore arm handles the last case.

The add method descends from the root to a leaf, halving the cell as it goes. A let-else extracts the root or makes the new leaf the root. When it reaches an occupied leaf at the same coordinates it chains the new leaf in front through the next field, which is how coincident points are kept. Otherwise it splits in a loop, creating internal nodes until the two points fall into different quadrants.

## Walking the tree and how the crate uses it
Lines: 215-269
The private children helper returns the four child slots only for an Internal quad, using Option to say that a leaf has none.

The visit_after method takes a closure bound by impl FnMut, so the caller can mutate state across calls, and the closure receives a mutable reference to the tree plus the quad index. It collects an order with an explicit stack, then pops that order so every quad is handled after its children. Using an explicit stack avoids recursion limits on deep trees. The visit method is pre-order and its callback returns a bool: true means skip the children. It pushes children in reverse so quadrant zero pops first, and passes each quad its own extent.

```mermaid
stateDiagram-v2
[*] --> Pushed
Pushed --> Visited : callback runs
Visited --> Skipped : callback true
Visited --> Expanded : callback false
Expanded --> Pushed
Skipped --> [*]
```

Nothing in this file refers to other modules, so it can be read alone. The graph canvas force code, defined elsewhere in the learning folder, is the user: it builds a Quadtree from node positions, fills value, x and y in visit_after to get aggregate charge, and then calls visit with the extent to apply a many-body force with an approximation cutoff.

