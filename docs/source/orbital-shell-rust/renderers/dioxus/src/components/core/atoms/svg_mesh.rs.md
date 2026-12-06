## What this file is for
Lines: 1-22
This file renders the svg-mesh pattern, a ring of nodes with lines between some of them, used as a network style decoration. It is one of the svg atoms that can be a full svg or a group inside a larger svg. SvgMeshRenderer is a unit struct with an associated NAME constant, and the trait implementation returns it as the pattern name.

## Reading props and node positions
Lines: 23-44
render reads the centre, the node count, a radius, a colour, a connection density clamped to the range zero to one, and an opacity. The node positions come from a range over the count, mapped to points on a circle. The angle is the node's share of a full turn, using the constant TAU, minus a quarter turn from FRAC_PI_2 so the first node is at the top. The x and y come from cosine and sine times the radius.

## Connections
Lines: 45-60
all_pairs lists every pair of node indices with the lower index first. It uses flat_map over a range, with an inner range from the next index to the end, and a move closure that carries the outer index. The number of connections is the pair count times the density, rounded. The pairs are limited with take, and each pair is turned into the four coordinates of its endpoints by indexing the positions Vec. Because the pairs are taken in order and not chosen at random, the same props always give the same picture.

```mermaid
flowchart LR
A[node count] --> B[positions on circle]
A --> C[all pairs]
C --> D[take by density]
B --> E[lines and circles]
D --> E
```

## Root or group
Lines: 61-79
The asRoot flag, size and shared attributes follow the same pattern as the sibling svg atoms. The group draws a faint line for each connection, then a circle for each node. A for loop with destructuring unpacks the tuples. If as_root is true, the group is wrapped in an svg with a view box, otherwise it is returned alone.

The registry, defined elsewhere, registers this renderer under the name svg-mesh.
