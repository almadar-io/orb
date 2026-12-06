## What this file is for
Lines: 1-24

This file defines AvlTransitionEdge, a React Flow edge for state machine transitions. The header says it draws a Bezier path with the event label at the midpoint, a guard diamond and an effect dot beside the label, and uses solid lines for forward transitions and dashed lighter lines for backward ones. It is in the avl molecules folder of the web renderer.

The imports are React; BaseEdge, EdgeLabelRenderer, getBezierPath and the Edge and EdgeProps types from the xyflow package; useTranslate from the renderer core; and CONNECTION_COLORS from the theme.

AvlTransitionEdgeData has an index signature allowing string, boolean or undefined values, plus a required event and optional hasGuard and hasEffects flags. The index signature is needed because React Flow wants edge data to be a record. AvlTransitionFlowEdge aliases Edge with this data type and the literal edge type transition. Edge is generic over its data and its type name.

## The component
Lines: 25-57

The component is a React.FC of EdgeProps for that edge type, so data is typed. It gets t from useTranslate and the path and midpoint from getBezierPath. The edge counts as backward when the target is left of the source, and the style is picked from CONNECTION_COLORS.backward or forward with a ternary. BaseEdge draws the path with a style made of the color, width and dash from the chosen style, followed by a spread of the incoming style, so a caller can override.

```mermaid
flowchart LR
A[source and target x] --> B{Backward}
B -->|yes| C[backward style]
B -->|no| D[forward style]
C --> E[BaseEdge]
D --> E
```

## The label
Lines: 58-79

EdgeLabelRenderer renders HTML above the graph. The label wrapper is moved to the midpoint by a transform, accepts pointer events, and has nodrag and nopan class names so the graph ignores it. Inside, a rotated small square shows a guard when hasGuard is truthy, with a translated title. A pill shows the event name or an empty string, truncated to 160 pixels. A small dot shows effects when hasEffects is truthy, with a translated title. The expression a and b in JSX renders b only when a is truthy. The last line sets displayName.

## How the crate uses it
Lines: 78-78

The file exports the data type, the edge alias and the component. Where it is registered with a graph is defined elsewhere.
