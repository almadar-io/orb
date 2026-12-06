## What this file is for
Lines: 1-152

GraphCanvas is a React component in the web renderer of the TypeScript shell. It draws a node and link graph on an HTML canvas, laid out by a force simulation from the d3-force library. The header says canvas is necessary for performance, and that the component follows the renderer's interface rules: UI events through the event bus, isLoading and error props, and a className.

The imports show the pieces. React hooks manage state and effects. The state components LoadingState, ErrorState and EmptyState handle the non-graph cases. useCanvasGestures, useCanvasTheme, and helpers from the lib folder handle pointers, theme tokens and drawing style. Those are defined elsewhere.

The type section comes next. GraphNodeMark is a discriminated union: a suggested mark or a proposed mark, told apart by the kind field, so a check on kind narrows the type. GraphNode is an intersection of EventPayload with an object of id, label, group, color, size, badge, mark and optional coordinates. GraphEdge, GraphSimilarity, GraphAction and GraphNodeAction are interfaces. The similarity comment explains that similarity pairs are used only for layout and never drawn. GraphCanvasProps lists the tunables: nodes, edges, proposed edges, similarity, height, labels, interaction flags, click callbacks, an event, the selected node, repulsion, link distance, node spacing, link opacity and a layout choice of force, circular or grid.

```mermaid
classDiagram
GraphCanvasProps --> GraphNode : nodes
GraphCanvasProps --> GraphEdge : edges
GraphCanvasProps --> GraphSimilarity : similarity
GraphNode --> GraphNodeMark : mark
```

## Constants and helper functions
Lines: 153-247

GROUP_COLORS re-exports the theme series. GROUP_GRAVITY and UNGROUPED_GRAVITY are two strength constants, and the comment explains the tradeoff: strong gravity keeps same group nodes in islands even when cross links disagree.

SimNode is a type that adds velocity and fixed coordinate fields that the d3 simulation reads, plus a cached label width. The comment says the fixed fields stay undefined so the nodes stay free. measureLabelWidth keeps one module level offscreen canvas context, created lazily, and measures text with it. It guards against a missing document so it can run during server rendering, and falls back to an estimate.

getGroupColor picks a color by the group's index with the remainder operator. hashSeed and mulberry32 are a small hash and a seeded pseudo random generator written with 32 bit integer tricks: Math.imul for integer multiplication, shifts, and the unsigned right shift. They make the layout deterministic, so the same graph lays out identically every time.

edgeStroke is exported. It maps an optional weight to a width between the thin and normal strokes and never to opacity, so no weight can hide an edge. resolveColor is also exported and resolves a CSS variable against an element, because canvas fill styles cannot read custom properties. truncateLabel cuts labels at 22 characters with an ellipsis. NO_NODES, NO_EDGES and NO_SIM are stable empty arrays used as defaults, and the comment explains that a new empty array on each render would change an effect's dependencies and loop.

## State and refs of the component
Lines: 248-399

GraphCanvas destructures its props with many defaults. It uses useId for a description id, finds the selected node, and creates refs for the canvas, the animation frame, the current zoom and offset, the simulated nodes, and whether a first layout has happened. The zoom and offset are both in state and mirrored in refs by assigning the ref value on every render, so gesture handlers read current values without stale closures.

An effect runs a requestAnimationFrame loop to advance a pulse counter only while a proposed node exists and motion is on, and cancels the frame in its cleanup. A second effect uses a ResizeObserver to track the canvas width, and disconnects it on cleanup. interactionRef holds the pointer mode, the dragged and pressed node ids and a few positions in a mutable ref, so dragging does not cause renders.

toCoords converts a mouse event to screen and graph coordinates, and nodeAt hit tests nodes by distance. handleAction and handleNodeClick emit UI events and call callbacks. groups lists the distinct group names with a Set. nodesKey and edgesKey build string signatures of the data, so the layout effect does not run again when a parent passes a new array with the same contents.

## The layout effect
Lines: 400-615

This large effect positions the nodes. It lays out in a virtual canvas larger than the view, scaled by the square root of the node count, and later fits the result back into view. Positions from the previous run are kept in a Map, so data changes do not make the graph jump.

New nodes get a start position by layout: a circle for circular, a grid for grid, and for force a seeded random spot from the node id. A full relayout happens only the first time or when less than half the nodes overlap with the previous set. In that case the code builds edge links and similarity links, then creates a forceSimulation with forces for edges, weak similarity springs, charge, collision, and per group pull toward ring targets. It is stopped at once and ticked three hundred times synchronously, so there is no animation.

d3 collision is circular, so the code adds a rectangle pass. rectsOf builds a circle box and a label box for each node, sep finds the smaller overlap axis, and up to twenty four passes push pairs apart. A bounding box fit then sets zoom and offset. Without a full relayout, new nodes are placed on a golden angle spiral around their group's centroid. The cleanup cancels any animation frame.

```mermaid
flowchart LR
A[Props change] --> B[Keep old positions]
B --> C[Seed new nodes]
C --> D[d3 simulation ticks]
D --> E[Rectangle cleanup]
E --> F[Fit to view]
```

## The render effect
Lines: 616-800

The render effect runs after every render and paints the canvas. It returns early without a canvas context or theme. It pulls colors, strokes and fonts from the canvas theme, then sets the transform to the device pixel ratio for crisp output, clears, and applies the offset and zoom.

When a node is hovered, a Set of its neighbors is built, and other nodes and edges are dimmed through globalAlpha. Edges are drawn first with edgeStroke, a line character from the theme and an optional label. Proposed edges are drawn dashed and faint. Nodes follow: a circle, a stroke that varies by selected, hovered or proposed state, a ring and dot for suggested nodes, a pulsing ring for proposed ones based on the pulse tick, a truncated label and a merge count badge. The final restore call undoes the saved transform.

```mermaid
flowchart LR
A[Theme] --> B[Edges]
B --> C[Proposed edges]
C --> D[Nodes and marks]
D --> E[Labels and badges]
```

## Zoom and pointer start
Lines: 801-900

handleZoomIn, handleZoomOut and handleReset change the zoom within the limits of 0.3 and 3. applyZoom keeps one canvas point fixed while zooming, by adjusting the offset from the ratio of new to old zoom, and reads the refs. applyPanDelta adds a delta to the offset. cancelSinglePointer drops any single pointer drag when a second finger starts a pinch.

handlePointerDown records the starting positions, finds the node under the pointer and chooses a mode: dragging if the node is draggable, panning if the graph is interactive, otherwise none. handlePointerMove pans by the mouse delta, or moves a dragged node to the new graph coordinates and zeroes its velocity, or else updates the hovered node. Each handler is wrapped in useCallback with its dependencies.

## Pointer up and gestures
Lines: 901-961

handlePointerUp measures how far the pointer moved and treats less than four pixels as a click. It resolves the node that was pressed at pointer down, since the node may have moved before release. A click on the merge badge calls onBadgeClick, found by a distance test from the badge center. A marked node calls onMarkClick, and otherwise handleNodeClick runs.

handlePointerLeave clears the hover. useCanvasGestures, a hook defined elsewhere, wraps pointers, wheel and pinch and returns handlers. A final effect attaches the wheel handler as a native non passive listener, because React's own wheel handler is passive and cannot call preventDefault, so the page would scroll while zooming.

## Tooltip and early returns
Lines: 962-1012

handleDoubleClick hits tests and calls onNodeDoubleClick. Because a canvas has no DOM node per graph node, a truncated label is shown in a tooltip positioned from the node's graph coordinates, the offset, the zoom and the canvas rectangle. The style is computed by an immediately called arrow function that returns undefined when anything is missing.

Loading, error and no nodes return LoadingState, ErrorState and EmptyState, after all hooks have run, which keeps the hook order stable.

## The rendered tree
Lines: 1013-1135

The main return is a Card with an optional header holding the title, zoom buttons and action badges. The canvas has a backing store sized by the device pixel ratio, a role of img, an aria-label, an optional aria-describedby linked to a hidden description, and all the gesture handlers. domPassthrough filters the leftover props.

Selected node actions are drawn as a floating group of buttons placed beside the node, each emitting a UI event with the node id. A hidden status region announces the selected node. The tooltip is rendered through ThemedPortal. When there is more than one group, a legend row shows a color dot and a name per group. The file ends by setting displayName.

Pages and behaviors use GraphCanvas for knowledge graphs. GraphView, the next file in the folder, is a sibling view. The hooks and theme helpers used here are defined elsewhere in the renderer.

```mermaid
sequenceDiagram
User->>Canvas: pointer down
Canvas->>Gestures: handlePointerDown
User->>Canvas: pointer up
Canvas->>GraphCanvas: handlePointerUp
GraphCanvas->>EventBus: UI node click
```
