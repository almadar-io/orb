## What this file is for
Lines: 1-22
This file defines AlgoGraphCanvas, a learning molecule for graph algorithms. The header says it shows nodes in a deterministic layout, with edges and node badges, mapped and drawn by orbital-canvas. Like its siblings it is a thin wrapper: it builds a pattern config and passes it to OrbitalSceneCanvas, defined elsewhere.

It reuses LearningCanvasState and shapeClickCallbacks from the LearningCanvas atom, plus the types of shapes. It also imports nodeClickPayload from the orbital sceneConfig module. Several imported types (LearningPoint, LearningReadout, LearningTracePanel) are not used in this file.

```mermaid
flowchart LR
A[AlgoGraphCanvas] --> B[PatternConfig algo-graph-canvas]
B --> C[OrbitalSceneCanvas]
D[nodeClickPayload] --> A
E[LearningCanvasState] --> A
```

## Graph data types
Lines: 24-59
Three union types name states: AlgoGraphNodeState (unvisited, frontier, current, visited, goal, path), AlgoGraphEdgeState and AlgoGraphLayout (manual, tree, layered, circle). AlgoGraphNodeBadge is a text and optional colour. AlgoGraphNode has an id, optional x and y used only by the manual layout, a label, a state that drives the default colour through a table that the comment names, NODE_STATE_COLOR, a colour, a radius and a badge. AlgoGraphEdge has from, to, directed, weight, label, state and colour. The colour tables themselves are not in this file, so the actual colours are decided in the code that draws the scene.

## The props
Lines: 61-88
AlgoGraphCanvasProps extends the aria attributes minus A11yProps, and A11yProps. It has size, title, background, a series palette override, keyboard maps, nodes, edges, a layout, a root id for the tree layout (falling back to the first node without incoming edges), extra shapes in pixel coordinates, interactive, animate, onShapeClick, onNodeClick with an id and label and index, isLoading and error.

## The component
Lines: 91-145
The component destructures the props with defaults: 600 by 400, empty nodes, edges and shapes, manual layout. The config is a useMemo of PatternConfig of algo-graph-canvas with every field and a full dependency list. The layout is computed on the drawing side, not here: this file only passes the layout name.

The callbacks are a useMemo too. It spreads shapeClickCallbacks first and then, only when onNodeClick exists, adds an onNodeClick function that converts the delivered value with nodeClickPayload and calls the user function when the payload is not empty. Spreading undefined into an object is allowed and adds nothing, which is why the first spread is safe.

```mermaid
stateDiagram-v2
[*] --> Placeholder : isLoading or error
Placeholder --> Scene : data ready
Scene --> Scene : config changes
```

## Rendering and use
Lines: 147-166
On loading or error it renders a Card with an optional title and the shared placeholder. Otherwise it renders a Card with the optional title and an OrbitalSceneCanvas given the pattern name, config, size, callbacks and key maps. The size uses the nullish operator again even though defaults already exist, which is redundant. The file has no displayName and no default export.

The pattern name algo-graph-canvas ties this component to the renderer that knows how to lay out and draw graphs. That renderer is defined elsewhere.
