## What this file is for
Lines: 1-18

This file defines AvlGraphCanvas, the chrome that every AVL graph shares. The header lists it: the zoom range, fitting the graph with the padding a lens chooses, the dotted background, and zoom controls that are hidden on compact screens, which pinch to zoom. A lens supplies its own nodes, node types and handlers, and the component must sit inside a ReactFlowProvider. It is in the avl organisms folder of the web renderer.

The imports are React, several pieces of the xyflow package including ReactFlow, Controls, Background and types, the DependencyNode and DependencyColumnNode components from the SystemNode file in the molecules folder, and the LEGIBLE_FIT_ZOOM constant from lib/avl-legible-fit.

AVL_GRAPH_NODE_TYPES is an exported object of type NodeTypes that maps the keys dependency and dependencyColumn to the two node components. Its comment says these are the node types for a layered graph, pills and their column headers. React Flow looks up a node's type string in a map like this to pick the component.

## Props with generics
Lines: 19-25

AvlGraphCanvasProps is a generic type alias with two type parameters, N for the node type and E for the edge type, each constrained to extend Node or Edge and defaulting to them. An intersection joins ReactFlowProps of N and E with two extra fields, a required fitPadding and an optional compact flag. A constraint with extends limits what a caller may pass, and a default lets callers omit the parameter.

## The component
Lines: 26-53

AvlGraphCanvas is a generic function with the same type parameters. Its parameter list destructures fitPadding, compact with a default of false, and children, and gathers all other props into flow with the rest syntax. It returns a ReactFlow element with explicit generic arguments. Defaults come first: no zoom on double click, a zoom range from 0.1 to 2, automatic fit with the padding and the minimum zoom from LEGIBLE_FIT_ZOOM, the attribution hidden, and a theme background. Then the spread of flow comes last, so a lens can override any default. When compact is false, themed Controls with the interactive button hidden are drawn. A Background with a dot pattern and the children, whatever the lens adds, follow.

```mermaid
flowchart LR
A[Lens props] --> B[AvlGraphCanvas]
B --> C[ReactFlow]
B --> D[Controls]
B --> E[Background dots]
```

## How the crate uses it
Lines: 52-52

The file exports the node type map, the props type and the component, and it has no displayName line. The lenses that use it are defined elsewhere.
