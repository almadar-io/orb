## What this file is for
Lines: 1-22

This file defines AvlEventWireEdge, a React Flow custom edge that draws event wiring between orbitals: a dashed Bezier path with the event name in a pill at its midpoint. It is in the avl molecules folder of the web renderer and takes its dash and width from CONNECTION_COLORS.emitListen in the avl theme.

The imports are React; BaseEdge, EdgeLabelRenderer, getBezierPath and the Edge and EdgeProps types from the xyflow package; and avlTint and CONNECTION_COLORS from the theme.

AvlEventWireEdgeData is the data an edge carries. It has an index signature, which allows any extra string keys whose value is a string, boolean or undefined, plus a required event string and an optional compatible flag. The index signature is needed because the library's Edge type wants its data to be a record. AvlEventWireFlowEdge is an alias for Edge with that data and the literal type name eventWire. Edge takes two generic parameters, the data type and the edge type name, which ties the data shape to the type string.

## The component
Lines: 23-54

The component is a React.FC of EdgeProps with that edge type, so data is typed. getBezierPath returns the path and the midpoint. isCompatible is true unless data.compatible is explicitly false, which is written with optional chaining and a not equal check so a missing value counts as compatible. The wire color is the emit listen color when compatible and the error color variable otherwise, which shows mismatched event wiring in red.

BaseEdge draws the path, with the style built by an object spread so a caller's style is applied last.

```mermaid
flowchart LR
A[data compatible] --> B[wireColor]
B --> C[BaseEdge]
B --> D[Event pill]
E[getBezierPath] --> C
E --> D
```

## The label pill
Lines: 55-77

EdgeLabelRenderer puts an HTML div over the graph at the midpoint, moved by a transform that centers it first. Unlike the binding edge, this wrapper allows pointer events, so the pill can be hovered, while nodrag and nopan keep the graph from reacting. The inner div is a rounded pill with a border and a truncated maximum width of 180 pixels, colored by wireColor, with a background from avlTint at eight percent. It shows the event name or an empty string through the nullish operator. The final line sets displayName.

## How the crate uses it
Lines: 76-76

The file exports the data type, the edge type alias and the component. Where the edge is registered with a graph is defined elsewhere.
