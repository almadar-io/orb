## What this file is for
Lines: 1-46
This file defines Canvas, the unified game canvas host. Its header says one canvas element, written as type canvas with a mode, a camera and children, renders authored neutral draw drawables through either a 2D painter or a 3D painter chosen by mode. Both painters consume the same drawables list and differ only in how a scene position is projected and how shapes are rasterized or turned into meshes.

The header also explains two mappings done here: the neutral core Camera is translated to each host's older vocabulary, and click and hover events are a single event name forwarded to whichever painter is selected. The imports show the three possible back ends: Canvas2D from the sibling file, and OrbitalSceneCanvas and OrbitalCanvas3D from lib/drawable/orbital, which are the wasm powered orbital-canvas painters. The file also uses React hooks, a logger and core types such as Camera, EventEmit, EventKey and PatternConfig.

```mermaid
flowchart LR
A[Canvas] --> B[Canvas2D]
A --> C[OrbitalSceneCanvas]
A --> D[OrbitalCanvas3D]
E[to2DCamera] --> A
F[cameraConfig] --> A
```

## The props, view settings
Lines: 47-98
CanvasMode is a union of 2d and 3d, and CanvasPainter is the single literal orbital. CanvasProps extends the aria attributes without A11yProps, plus A11yProps. The first fields are painter, mode, drawables as an array of DrawableNode, description, camera, projection and shared view settings such as className, isLoading, fillContainer (a boolean or the literal width), minHeight, unitScale, showMinimap, fit, tileWidth, background image and colour, world size, pixelsPerUnit and 3D presentation flags, fogOfWar as a two-dimensional boolean array, lighting and post. The comments say which painter each setting belongs to, and many are limited to 3D or to the orbital painter.

## The props, events
Lines: 100-160
The event props use EventEmit of a payload type, a generic from core that names an event and fixes its payload. A long comment explains a type choice: the click payload is the intersection of the 2D and 3D shapes, because an all-optional single shape was not assignable to both hosts, and the pattern sync tool later flattens it to optional fields.

The list covers tile and unit clicks, hover and leave, feature click, five pointer events, pointerMoves, ready, wheelEvent, scroll, direction and directionEvent, motionEvent for reduced motion, themeLayer, measureEvent, origins and originsEvent, resizeEvent, textInputEvent, keyEvent, accessEvent for assistive technology, and three maps keyMap, keyUpMap and gestureMap from a key or gesture name to an EventKey. These maps make input device agnostic: the board names a semantic event and the canvas emits it.

## Edit mode and children
Lines: 162-182
For a game studio there are editable, selectedId, onSelect, onMove, selectEvent and moveEvent. The comment says they are additive and suppress tile and unit clicks while active. children is a React node for drawable children written in JSX.

## Camera mapping
Lines: 184-194
canvasLog creates a named logger. to2DCamera is exported. It takes the neutral camera mode and an optional controls flag, and returns the 2D host's camera mode: follow stays follow, disabled controls or the fixed framings isometric and top-down become fixed, and everything else, which is 3D native, becomes pan-zoom. The return type Canvas2DCameraMode is imported under an alias.

## Component setup
Lines: 196-322
The component has defaults of mode 2d, and destructures every prop, putting the rest in a variable for the DOM passthrough. It logs a debug line and takes the zoom from the camera.

For 3D, JSX children register through context into a ref array. In 3d mode the array is reset on each render. registerChildDrawable is memoized with useCallback. An effect without a dependency list runs after every commit and copies the registered nodes into state, so the 3D canvas redraws. A guard keeps the adopted set when children bailed out and registered nothing, and the update is skipped when the JSON of the old and new arrays match, which avoids a render loop.

The 3D config and the orbital 2D config are built with useMemo as PatternConfig of canvas, each with a dependency list naming every field. A shared type means the scene config is the pattern's own props.

```mermaid
sequenceDiagram
Child->>DrawableRegistryContext: register node
Canvas->>Canvas: effect adopts nodes into state
Canvas->>OrbitalCanvas3D: drawables merged with children
```

## Choosing a painter
Lines: 371-463
allDrawables merges the drawables prop with adopted children. The function then returns one of three trees. In 3d mode it renders a div with role img, a hidden description, then a loading placeholder or OrbitalCanvas3D with its config. Spread of conditional objects such as the one for fillContainer passes a prop only when it is defined. A hidden div mounts the JSX children inside the registry provider.

When painter is orbital, it renders OrbitalSceneCanvas with the 2D config and a default size of 800 by 600. Otherwise it renders Canvas2D with the mapped camera, zoom as scale, follow target and position, background and the same event props. A displayName ends the file.

```mermaid
sequenceDiagram
Board->>Canvas: mode, camera, drawables
Canvas->>Canvas: to2DCamera and cameraConfig
Canvas->>Canvas2D: default 2D painter
Canvas->>OrbitalCanvas3D: mode 3d
```

## How the crate uses it
Lines: 465-465
Canvas is the entry the pattern pipeline uses for the canvas pattern, as the header says it retires direct use of canvas-2d and game-canvas-3d. The three painters it calls are defined elsewhere, and to2DCamera is exported for reuse.
