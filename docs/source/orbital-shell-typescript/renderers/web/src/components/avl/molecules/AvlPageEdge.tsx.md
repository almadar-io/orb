## What this file is for
Lines: 1-13

This file defines AvlPageEdge, a thin solid React Flow edge used for page to trait references. It sits in the avl molecules folder of the web renderer and is the plainest of the custom edges there. The header says it is slate colored and one pixel wide.

The imports are React and, from the xyflow package, BaseEdge, getBezierPath and the EdgeProps type. A constant PAGE_EDGE_COLOR holds the CSS variable var(--color-muted-foreground), so the stroke follows the theme.

## The component
Lines: 14-41

AvlPageEdge is a React.FC of EdgeProps. It destructures only the fields it needs: id, the source and target coordinates and positions, the marker and style. getBezierPath returns a tuple, and array destructuring takes only the first item, the path string.

BaseEdge draws that path. Its style object sets the stroke and a width of 1, then spreads the incoming style last, so a caller can override either value. Spread order decides precedence in an object literal.

```mermaid
flowchart LR
A[EdgeProps] --> B[getBezierPath]
B --> C[BaseEdge]
D[PAGE_EDGE_COLOR] --> C
```

## How the crate uses it
Lines: 43-43

The last line sets displayName. It differs from the backward and binding edges only in style: no dash and no label. Where the edge is registered as a type for a graph is defined elsewhere.
