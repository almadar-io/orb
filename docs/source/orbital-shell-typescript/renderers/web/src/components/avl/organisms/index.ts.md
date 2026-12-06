## What this file is for
Lines: 1-8
This index.ts is the barrel file for the AVL organisms folder in the web renderer. A barrel is a module that holds no logic and only re-exports names from sibling modules, so consumers can import from one path. The header comment says FlowCanvas is the primary organism in version three of the design and that AvlCosmicZoom delegates to it.

Every statement here is an export from clause. The form export { Name, type NameProps } from path re-exports a value and a type together. The type modifier on an item marks it as type only, so it is erased at compile time and does not create a runtime import.

## The primary organisms
Lines: 9-31
The first group exports the main canvas pieces: FlowCanvas with its props and the CanvasScope and CanvasFocusChange types, AvlGraphCanvas with AVL_GRAPH_NODE_TYPES, OrbInspector, and LayersPanel with the helpers schemaToLayerItems and parseLayerId and the LayerIdParts type. ZoomBreadcrumb and ZoomLegend follow. These are the overlays and panels that make up the canvas experience.

A facade follows: AvlCosmicZoom keeps the older version two interface working. A pure SVG visualization, AvlOrbitalsCosmicZoom, is exported for documentation use without React Flow. Two retained scene renderers, AvlTraitScene and AvlTransitionScene, are exported because other parts use them internally. The definitions of all of these live in sibling files and are not shown here.

```mermaid
flowchart LR
A[Index] --> B[FlowCanvas]
A --> C[OrbInspector]
A --> D[LayersPanel]
A --> E[Scene renderers]
```

## Utilities, parser and zoom state
Lines: 33-60
AvlClickTarget and AvlLegend are exported as small utilities. The parser group reaches outside the folder with a relative path to lib/avl-schema-parser and re-exports four functions, parseApplicationLevel, parseOrbitalLevel, parseTraitLevel and parseTransitionLevel, with their data types and CrossLink and ExprTreeNode. These match the four levels of the zoom hierarchy.

The zoom state group re-exports zoomReducer, initialZoomState and getBreadcrumbs from lib/avl-zoom-state with the ZoomLevel, ZoomState, ZoomAction and BreadcrumbSegment types. A reducer is a function from a state and an action to a new state, the pattern React uses with useReducer. Re-exporting it here lets outside code drive the same zoom logic as the canvas.

```mermaid
flowchart LR
A[Index] --> B[Parser]
A --> C[Zoom state]
B --> D[Four parse functions]
C --> E[zoomReducer]
```

## How the rest of the crate uses it
Lines: 60-60
Code elsewhere in the web renderer imports the AVL organisms through this one path rather than naming each file. Moving a component inside the folder only needs this barrel to change. Note that patterns.ts in the parent folder is a separate, curated list and does not simply copy this one.
