## What this file is for
Lines: 1-14

This file defines AvlBindingEdge, a React Flow custom edge that draws a data binding connection as a thin dotted violet line with a small at sign at its midpoint. It sits in the avl molecules folder of the web renderer.

The imports are React and, from the xyflow package, BaseEdge, EdgeLabelRenderer, getBezierPath and the EdgeProps type. A constant BINDING_COLOR holds the CSS variable var(--color-accent), so the color follows the theme instead of a fixed value.

## The path and the line
Lines: 15-42

The component is a React.FC of EdgeProps. It destructures the id, the source and target coordinates and handle positions, the marker and a style override. This time getBezierPath returns a tuple of three values, and the code keeps all three with array destructuring: the path string, and the x and y of the path's midpoint as labelX and labelY.

BaseEdge draws the path. Its style spreads in a stroke color, a width of 1 and a dash array of 3 2, then spreads the incoming style last, so a caller's style wins on any shared key.

## The label
Lines: 43-61

EdgeLabelRenderer is a library component that renders its children into an HTML layer above the SVG, which lets the label be a normal div instead of SVG text. The div is positioned absolutely, and its inline transform first centers itself with translate of minus fifty percent and then moves to labelX and labelY. The class names pointer-events-none, nodrag and nopan stop the label from taking mouse input or starting a drag. Inside it a span shows the at sign in a tiny monospace font in the binding color.

```mermaid
flowchart LR
A[getBezierPath] --> B[BaseEdge]
A --> C[EdgeLabelRenderer]
D[BINDING_COLOR] --> B
D --> C
```

The fragment syntax with empty angle brackets lets the component return two siblings without an extra wrapper element. The last line sets displayName.

## How the crate uses it
Lines: 61-61

Another file must register this edge under a type name for the graph to use it; this file only exports the component.
