## What this file is for
Lines: 1-12

This file defines AvlBackwardEdge, a custom edge for the React Flow graph library that draws a backward or retry transition as a dashed line. It lives in the avl molecules folder of the web renderer. A custom edge in React Flow is a component that the graph renders for each connection of a given type.

The header comment says it uses the backward styling from CONNECTION_COLORS. The imports are React, three names from the xyflow package, BaseEdge, getBezierPath and the EdgeProps type, and CONNECTION_COLORS from the avl theme module.

## The component
Lines: 13-41

AvlBackwardEdge is a React.FC typed with EdgeProps, the props type the library passes to every edge: an id, source and target coordinates, positions of the two handles, a marker and an optional style. The parameter list destructures only the fields it needs.

getBezierPath takes the coordinates and positions and returns a tuple whose first item is the SVG path string. The code uses array destructuring to take only that item. BaseEdge then draws the path with the id and markerEnd. The style prop is an object built by spreading: the stroke color, width and dash pattern come from CONNECTION_COLORS.backward, and then the spread of the incoming style comes last, so a caller can override any of them. Object spread order decides which value wins; later keys replace earlier ones.

```mermaid
flowchart LR
A[EdgeProps] --> B[getBezierPath]
B --> C[BaseEdge]
D[CONNECTION_COLORS] --> C
```

## How the crate uses it
Lines: 43-43

The displayName line names the component for dev tools. Where this edge type is registered with the graph is defined elsewhere, probably in a canvas file, but this file does not show it.
