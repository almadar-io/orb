## What this file is for
Lines: 1-13

This file is the barrel for the avl molecules folder: a module that only re-exports names so other code can import them from one place. It holds no logic. The first twelve lines re-export the main molecule components, each with its props type: AvlStateMachine, AvlCircuit, AvlGlyph with AVL_GLYPH_KINDS and its types, AvlOrbitalUnit, AvlClosedCircuit, AvlEmitListen, AvlSlotMap, AvlExprTree, AvlTransitionLane, AvlSwimLane and AvlBehaviorGlyph with DOMAIN_COLORS. Props types use the inline type modifier, which marks a name as type only so a bundler can drop it.

Line 12 re-exports five layout helpers from lib/avl-layout: ringPositions, arcPath, radialPositions, gridPositions and curveControlPoint. Those functions are defined elsewhere.

```mermaid
flowchart LR
A[molecules index] --> B[Diagram molecules]
A --> C[avl-layout helpers]
A --> D[Canvas lib exports]
A --> E[Node and edge components]
```

## Canvas types and utilities
Lines: 14-19

The V3 block re-exports from the lib folder rather than from this folder: the ZoomBand type and ZOOM_BAND_THRESHOLDS, the node and edge data types from the flow converter, the zoom helpers computeZoomBand, zoomProgress, useZoomBand and ZoomBandContext, the schemaToFlowGraph function, and from avl-elk-layout the computeTraitLayout, edgePath, stateWidth and STATE_H items with the LayoutNode, LayoutEdge and ElkLayout types. A barrel can mix sources like this so the public surface lives in one file.

## Node and edge components
Lines: 21-33

The next blocks re-export the React Flow node components SystemNode, SystemBandNode, DependencyNode, DependencyColumnNode and SystemMapContext with its value type, MiniStateMachine, ModuleCard, BehaviorView and DetailView. Then come the edge components AvlTransitionEdge and AvlEventWireEdge with their data types, AvlBackwardEdge, AvlPageEdge and AvlBindingEdge.

## Projection components
Lines: 35-43

The last block, labeled V3 Revised, re-exports preview converter types and values: ViewLevel, PreviewNodeData, EventEdgeData and others, SCREEN_SIZE_PRESETS, schemaToOverviewGraph, stateOptionsOf, canvasViewGraph, initialStateOf, LIVE_STATE and several canvas option types. It also exports OrbPreviewNode with ScreenSizeContext and EventFlowEdge. A final comment heading, Behavior Compose components, has nothing under it.

Several molecules in this folder are not exported here, for example AvlExplain, AvlEffectChip and AvlTransitionDetail; the folder's other files import those by path.

## How the crate uses it
Lines: 42-43

Code elsewhere in the renderer can import these names from the molecules folder, and the organisms in the sibling folder are the likely consumers; the file itself does not say which ones.
