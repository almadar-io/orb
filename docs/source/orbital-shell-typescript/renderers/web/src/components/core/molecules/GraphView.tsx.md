## What this file is for
Lines: 1-80

GraphView is a React molecule in the web renderer of the TypeScript shell. It draws a node and link graph as SVG, using a small force simulation written in the file, or a static layout from a helper. The header says it is purely presentational: no entity, no event bus and no translations beyond one string. It takes raw nodes and edges. This differs from GraphCanvas, which draws on a canvas with the d3-force library.

The type section defines GraphViewNode as an object type with an id and optional label, color, size and group, and GraphViewEdge as an interface. GraphViewProps extends the intersection of React.AriaAttributes, without the keys A11yProps owns, and A11yProps. It has nodes, edges, click and hover callbacks, a width, a height, a surface mode, label and zoom to fit flags, and a layout union of force, flow, tree and radial. The doc tags on layout, tier and synonyms, are metadata for tools. The default group colors are re-exported from the theme helper, and two default colors are exported constants.

```mermaid
classDiagram
GraphViewProps --> GraphViewNode : nodes
GraphViewProps --> GraphViewEdge : edges
GraphViewProps --> SurfaceMode : surface
```

## Geometry helpers
Lines: 81-150

SimNode is an internal interface for a node that is being simulated: a position, a velocity and force accumulators fx and fy. EDGE_ARROW_GAP is an exported constant for the gap between an arrowhead and a node edge.

edgeEndpoints is an exported pure function. For two circles it computes the unit vector between centers with Math.hypot and moves the start and end points to the circle rims, leaving a gap for the arrowhead at the target. If the circles are too close it returns center to center. radialEdgePath builds an SVG path string with a cubic curve whose control points lie along each node's own spoke from the center, using Math.atan2 to find the angle, so edges in a radial layout curve smoothly. radialRings rounds distances from the center, removes duplicates with a Set and sorts them, giving the ring radii. resolveNodeColor prefers the node's color, then the group color by index, then the default.

Exporting these small functions lets tests call them without rendering.

## State and the simulation effect
Lines: 151-340

GraphView destructures its props with defaults and creates refs and state: simulated nodes, a settled flag, the hovered id and the measured dimensions. The width and height come from props or from the measured container. useMemo computes the distinct groups, using a type predicate in the filter to narrow to string, and a Set of connected ids for the hovered node. An effect measures the container and listens for window resize, when no explicit size is given, and removes the listener in its cleanup.

The main effect builds the initial nodes on a circle with a small random jitter. For a non force layout it asks computeStaticLayout, a helper defined elsewhere, for positions, and sets the nodes at once and marks the graph as settled. For the force layout it runs a loop through requestAnimationFrame, up to 120 iterations. Each tick resets forces, adds pairwise repulsion that falls with the square of the distance, adds spring attraction along edges toward a rest length of 100, adds a pull to the center, then updates velocity with damping, moves nodes and clamps them to a margin. Every tick copies the array into state, which triggers a render. The cleanup cancels the pending frame.

Unlike GraphCanvas, this layout uses Math.random for the start jitter, so it is not deterministic.

```mermaid
flowchart LR
A[Nodes and edges] --> B[Initial circle]
B --> C[Repulsion]
C --> D[Edge springs]
D --> E[Center pull]
E --> F[Damped move]
```

## View box and handlers
Lines: 341-423

center is a memoized point. viewBox is computed by useMemo: until the layout has settled, or when zoom to fit is off, it is the full width and height, and otherwise it is the bounding box of the nodes plus padding. For a radial layout the box is also widened to include the outermost ring, using the array at method with minus one.

nodeMap is a Map from id to node, for edge lookups. The handlers are wrapped in useCallback. Mouse enter sets the hovered id and calls onNodeHover with a plain node object, leave clears it, and click calls onNodeClick. handleNodePointerDown makes a touch or pen tap call the same hover and click paths, since touch has no hover, and it ignores mouse events by checking pointerType. With no nodes, the component returns a small message box.

## The SVG
Lines: 424-598

The return calls contentSurface.provide, as other molecules do, and renders a Box with a role of group when nodes are clickable and img when not. Inside, an SVG uses the computed viewBox. For flow and tree layouts a marker definition draws arrowheads, using an id from useId so several graphs on a page do not clash. Radial layouts draw dashed ring circles.

Edges are drawn for each pair found in nodeMap. Hover dims edges that are not between connected nodes. Radial edges use a path from radialEdgePath, directed edges use the rim to rim endpoints, and others use center to center lines. A label is drawn above the middle with a stroke behind the text, using paintOrder, so text stays readable over lines.

Nodes are groups with a halo circle, a main circle and a label. pressableProps from the core adds keyboard and click behavior only when a click callback exists, and in that case aria-label and focus handlers are added by spreading a conditional object. The pointer down handler covers touch.

The file has a named and a default export. Programs reach this view through a graph pattern. The layout helper and the theme color series are defined elsewhere in the renderer.
