## What this file is for
Lines: 1-28

This file defines AvlTraitScene, the version two scene for zoom level three. The header describes a left to right horizontal flow with color coded states, transition lanes and swim lanes for emit and listen events. It returns SVG elements, so a parent svg must hold it. It sits in the avl organisms folder of the web renderer.

The imports are React hooks, createLogger from the logger package, useTranslate, the AvlState atom, the AvlTransitionLane and AvlSwimLane molecules, the AvlClickTarget sibling, computeTraitLayout, edgePath and the ElkLayout type from lib/avl-elk-layout, the TraitLevelData type and the connection colors. A logger named almadar:ui:avl:trait-scene is created between the imports. AvlTraitSceneProps has the data, an optional color and an optional onTransitionClick callback that gets an index and a position.

## Layout loading
Lines: 29-64

Two constants set the swim lane gutter to 120 and the center width to 360. The component is a React.FC with a default color. It keeps the layout in state, starting as null, and serializes the data to a string key in a memo. An effect calls computeTraitLayout, which returns a promise. The result goes to setLayout, and a failure goes to the logger as an error, with a conversion that handles Error objects and other values.

While the layout is null, the component returns a g element with a centered text for computing layout. Then it decides the view width: with external events the gutters on both sides are included, otherwise only the center plus a margin.

## Scaling and the machine
Lines: 65-97

The layout from ELK may be larger than the center area, so the code computes a scale: the smaller of one and the available width and height ratios. It then computes the scaled size and offsets that center the machine in the area. machineHeight adds room for the labels.

renderMachine is a variable that holds JSX. It draws the trait name and a line saying which entity it is linked to, then defines two arrow markers with fixed ids in a defs element. Fixed ids could clash if two scenes render at once, since ids are global to the page. A group applies a translate and scale to the ELK coordinates.

## Edges and states
Lines: 98-161

Each layout edge is drawn in a group. The connection style is selected by nested ternaries, self loop, backward or forward, and a marker is chosen accordingly. A path is drawn from the edge points with edgePath and a dash that is undefined when the style says none. An AvlTransitionLane is drawn at the label position with the event, the guard expression, the effects reduced to their types, and the flags. The click handler is passed only when a callback exists, and it converts the edge's position into canvas coordinates by adding the offsets and the gutter, so the caller can place a zoom animation.

States come after the edges so they draw on top. Each layout node becomes an AvlState atom with its position, size and role, with the transition count and the color.

```mermaid
flowchart LR
A[TraitLevelData] --> B[computeTraitLayout]
B --> C[ElkLayout]
C --> D[Edges and lanes]
C --> E[AvlState nodes]
```

## Wrapping and the crate
Lines: 163-181

If there are no external events, the machine is returned alone in a group shifted by the machine offset. Otherwise it is passed as children to an AvlSwimLane with the listened and emitted events, the center width, the height and the color. The last line sets displayName.

The file exports the props type and the component. The AvlCosmicZoom file now delegates to FlowCanvas, and the other cosmic zoom file says the older trait scene was retired, so users of this file are defined elsewhere.
