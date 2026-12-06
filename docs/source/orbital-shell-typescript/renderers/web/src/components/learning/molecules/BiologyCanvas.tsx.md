## What this file is for
Lines: 1-26
This file defines BiologyCanvas, a learning molecule for biology. The header lists what it draws in 2D: nodes, edges, compartments, bands, stages and a DNA helix, or a 3D scene. Both are mapped and drawn by orbital-canvas. Like the other learning canvases it is mostly data types plus a thin wrapper that builds a pattern config.

Two back ends are imported: OrbitalSceneCanvas for 2D and OrbitalCanvas3D for 3D, from lib/drawable/orbital. The file also pulls the MeshShapeKind type from the DrawMesh atom in the game folder, scene3dTypes for CanvasLighting and CanvasPost, cameraConfig from sceneConfig, and the LearningCanvas atom's shared placeholder and click helper.

```mermaid
flowchart LR
A[BiologyCanvas] --> B[PatternConfig biology-canvas]
B --> C[OrbitalSceneCanvas]
B --> D[OrbitalCanvas3D]
E[LearningCanvasState] --> A
```

## Nodes, edges and regions
Lines: 27-95
BiologyNode has x and y, optional z used only in 3D, radius, colour, label, a kind of cell, organelle, molecule or organism, a 3D mesh shape of the imported MeshShapeKind type, a 3D opacity and a 2D state. BiologyNodeState is default, highlight or muted. BiologyEdge has from, to, colour, label and a directed flag, with a synonyms JSDoc tag that helps the pattern tools match natural language.

BiologyCompartment is an ellipse outline with a position, full width and height, label, colour, fill, dash style and line width. BiologyBand is a horizontal stripe, and its colour cycles through series tones by index. BiologyStageState is pending, active or done, and BiologyStage is a chip with a label, state and colour.

## Helix types
Lines: 97-174
BiologyHelixRung and BiologyHelix are written as type aliases of object types, which are interchangeable with interfaces here. A rung has bases a and b and a state of paired, open or new. The helix has an optional panel position and size, with defaults named in comments in terms of the canvas size, the rungs, a fork fraction for how much is unzipped from the left, and colours.

BiologyHelixRung3D and BiologyHelix3D describe the 3D version: a rung count or per-rung overrides, radius, rise per rung, twist in degrees, strand colours, backbone and rung radii, a centre and unwound rung settings. A comment says that one of count or rungs is required, which the type does not enforce, since both are optional.

## The props
Lines: 176-239
BiologyCanvasProps extends the aria attributes minus A11yProps and A11yProps. After the shared size, title, background, series and key map fields, it has a mode of 2d or 3d, and 3D only camera, lighting and post. Then come data arrays nodes and edges, compartments, bands, stages with a stageStyle of timeline or ring, helix, helix3d and shapes, plus readouts, traces, showGrid, shadows, interactive, animate and the click callback. Comments mark each field as 2D only or 3D only. Interactive means pointer events in 2D and orbit controls in 3D.

## The component
Lines: 242-307
The component sets defaults: 600 by 400, 2d mode, empty arrays and a timeline for stages. It gets the translate function for the 3D label. The config is a useMemo of PatternConfig of biology-canvas, with the camera converted by cameraConfig and a dependency list of every field. shapeClickCallbacks is memoised.

```mermaid
stateDiagram-v2
[*] --> Placeholder : isLoading or error
Placeholder --> Scene2D : mode 2d
Placeholder --> Scene3D : mode 3d
```

## Rendering
Lines: 309-354
For loading or error, a Card with an optional title and the shared placeholder is returned. In 3d mode, a Card holds a Box that keeps the aspect ratio of the canvas and limits its width using a CSS min function with viewport height, with role img and a label of the title or a translated default, and renders OrbitalCanvas3D with the same config. The click prop is passed only when it exists, using a conditional spread.

Otherwise the 2D branch renders OrbitalSceneCanvas in a Card with the callbacks. The file has no displayName and no default export. The drawing code that interprets the biology-canvas pattern is defined elsewhere.
