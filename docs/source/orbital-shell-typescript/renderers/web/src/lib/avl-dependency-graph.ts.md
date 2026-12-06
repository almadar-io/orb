## What this file is for
Lines: 1-22
This file builds the dependencies view of the AVL diagrams, which the header calls the cosmic Dependencies lens. It shows the app over what it is built from: orbitals first, then the io realizations, std behaviors and std UI primitives they import, laid out left to right, with one edge for each uses import. The host supplies the graph data.

It imports React Flow's Node and Edge types, PreviewNodeData from the preview converter, layeredGraph and LayeredUnit from the layered graph module, and DependencyGraph and DependencyLayer from core. The re-export export type DependencyLayer and the alias SystemDependencies give this module's own names to core's types.

COLUMNS lists the five columns in order: app, io, std, primitive and unknown. WIDTH is a Record from each column to a pixel width. DEPENDENCY_ROW is an exported constant with the row height, gap, column gap and header height.

## Node ids and edges
Lines: 24-37
orbitalNodeId and behaviorNodeId prefix a name with orbital: or behavior:, so an orbital and a behavior with the same name cannot collide. importEdges returns an array of pairs of ids. For each orbital it adds an edge to each distinct import, using a Set to remove duplicates. For each behavior it adds edges to its own distinct imports, skipping an import equal to the behavior itself.

## Building the graph
Lines: 39-51
schemaToDependencyGraph makes one unit per orbital in the app column, then one per behavior, sorted by name with localeCompare, placed in the column named by the behavior's layer. It calls layeredGraph with the columns and widths, the units, the edges with ids made from source and target, the row settings and default handles. The layout work itself is in the layered graph module.

```mermaid
flowchart LR
A[SystemDependencies] --> B[importEdges]
A --> C[units]
B --> D[layeredGraph]
C --> D
D --> E[nodes and edges]
```

## Reach of a selection
Lines: 53-72
dependencyReach finds what a selected node is built from, upstream, and what reaches it, downstream. It defines an inner walk function that takes a start and a function that maps an edge to a hop or null. It keeps a seen set and a stack, pops a node, and for each edge computes the hop. If the hop begins at the current node, does not return to the selected one and is unseen, it records it and pushes it. This is an iterative depth-first search.

Upstream uses the edges as they are; downstream swaps each pair with a destructured arrow, so the walk follows edges backward. The function returns both sets.

## How the crate uses it
Lines: 72-72
The dependencies view in the web renderer calls schemaToDependencyGraph for nodes and edges and dependencyReach to highlight a selection. Those components are defined elsewhere.
