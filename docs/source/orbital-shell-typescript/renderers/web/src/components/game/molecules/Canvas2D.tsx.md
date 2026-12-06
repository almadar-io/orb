## What this file is for
Lines: 1-78
This file defines Canvas2D, the thin 2D draw host. The header calls it a pure walker: a board authors a drawables list of neutral draw children, and this host paints them through the portable Painter2D seam, projecting each scene position for the chosen projection. It owns no game data. Tiles, units, health bars and labels are all draw children composed in .lolo. Its only local state is view state: viewport size, camera and image caches.

The header also states the camera modes (pan-zoom, fixed, follow) and how pointers become events: the unprojected scene coordinate is emitted as a tile click or hover with x and y, and a leave emits an empty payload. The long import list shows the pieces it pulls together: hooks for camera, gestures, image cache and canvas theme, the web painter, the projector, paintDrawable for dispatch, hit testing helpers, and isometric math constants. The file also uses a logger for debug lines.

```mermaid
flowchart LR
A[Canvas2D] --> B[create2DProjector]
A --> C[paintDrawable]
A --> D[useCamera]
A --> E[hitTestSprites]
A --> F[MiniMap]
```

## Types and props
Lines: 80-235
TileCoord is a plain x and y pair. EditDragState is a private interface for one edit-mode drag: the drawable id, the pointer id, start positions in client pixels and scene units, a moved flag and the preview position. Projection and CameraMode are string literal unions. Platform and SidePlayer are retained shared types for the 3D side scene, as their comments say.

Canvas2DProps extends A11yProps. It lists description, className, isLoading, error, projection, drawables, backgroundImage (a bare URL or an Asset), the event props typed with EventEmit, keyMap, keyUpMap and gestureMap, edit mode props, the camera, scale, tileWidth, fit, showMinimap, followTarget, cameraPos, bgColor and children. The unitClickEvent doc says the id hit test was once a deferred fork. The scale comment explains legacy squared semantics: on screen cell width is about 256 times scale squared, converted internally against the native tile width.

## Helpers and the selection overlay
Lines: 237-290
normalizeBackdrop turns a bare string into a minimal decoration Asset, so later code handles only the Asset shape. The three edit constants hold the highlight theme colour name, a handle size of eight pixels and a readonly tuple of the four corner offsets. ReadonlyArray of readonly tuples forbids mutation.

selectionOverlayNodes builds the selection ring and the four corner handles as synthetic draw-shape descriptors. It calls the shared spriteRect, the same anchor math the hit test uses, so the ring matches what is painted. It converts the pixel rectangle to world units by dividing by the tile width, builds a ring with a stroke and no fill, maps the corners to small filled rectangles, and returns an array with the ring first.

## Component state and layout
Lines: 296-395
The function has many defaults, among them isometric projection, pan-zoom camera, scale 0.4 and showMinimap true. useId creates a stable DOM id for the description. useMemo with an empty dependency array creates a random instance id once for the debug logs.

JSX children register their nodes into a ref array through DrawableRegistryContext. The ref is reset at the top of every render so children register afresh, and the draw function reads it after commit. A local type guard isDrawableLayer narrows a node to one of three layer types using the type field, and the debug summary uses it.

Derived flags follow: isFree, squareGrid, and a layout that treats side as free. Refs hold the canvas and the container, and viewportSize is state, updated by a ResizeObserver set up in an effect. The observer callback ignores changes under two pixels and returns the previous state object then, which makes React skip a render. The effect returns a cleanup that disconnects the observer.

## Tile width, extent and zoom
Lines: 397-499
An atlas version counter is state, bumped by a callback so a late loaded atlas forces a redraw. detectedTileWidth scans the drawables for the first sprite or sprite layer item whose asset has an atlas, asks getAtlas, and uses the declared tileWidth or the first subtexture width, so the grid follows the art without configuration. The native tile width is the prop, else the detected one, else the TILE_WIDTH constant.

drawnItems comes from collectDrawnItems, scenePositions from it, and hitIndex from buildHitIndex, where later items win. gridExtent finds the largest x and y. defaultGridFocus is the grid centre when no camera position was authored. baseOffsetX is the isometric centering offset and zero for flat, free and side.

effectiveZoom is the single on-screen scaler. For free and side it is the raw scale. Without fit it converts the legacy squared contract with TILE_WIDTH times scale squared over the native width. With fit it computes the board extent for iso, hex or flat and chooses the smaller of the width and height ratios at 85 percent of the viewport. Number.isFinite guards fall back to scale. The projector is created with useMemo from the tile width, offset and layout.

```mermaid
flowchart LR
A[drawables] --> B[drawnItems]
B --> C[gridExtent]
C --> D[effectiveZoom]
D --> E[projector]
B --> F[hitIndex]
```

## Camera, animation and drawing
Lines: 501-707
unproject maps screen pixels back to scene coordinates, directly for free and side and through screenToIso otherwise. An effect binds the canvas capture and last drawables into a verification registry and clears them on cleanup. useCamera returns the camera refs and handlers.

Minimap tiles are one dot per scene position. drawableIsAnimated checks recursively whether a node needs the clock: shapes, sprites, groups and layers, and a fx layer that has items.

The draw function takes a time with default zero. Its inner scheduleAnimation requests another frame only if something animates, motion is not disabled by the theme, and the canvas is on screen, cancelling a pending frame first. Draw sets the canvas pixel size by the device pixel ratio only when it differs, since assigning a size reallocates the buffer. It clears, fills the background from the theme or the prop, paints the background image either cover-scaled for an atlas slice or tiled by the camera offset using a double modulo, and then paints.

When the drawables prop is empty it uses the JSX children collected by the registry. In both paths it centres the camera on the authored focus when not following and not dragging, saves painter state, translates and scales by the camera, and calls paintDrawable on each node, with colours resolved through the theme. In edit mode it paints the dragged node at its preview position and adds the selection overlay. A refs and effects block keeps a ref to the newest draw function so the animation frame never calls a stale closure, cancels the frame on unmount, and redraws when the on-screen flag changes.

```mermaid
sequenceDiagram
Effect->>draw: call draw with time
draw->>Painter2D: paintDrawable per node
draw->>draw: scheduleAnimation
draw->>requestAnimationFrame: next frame if animated
```

## Follow camera and redraw effects
Lines: 709-758
An effect sets the target camera position to the projected follow target, centred in the viewport. Several small effects call draw when the draw function changes, when images are pending and when an atlas arrives. A userZoomed ref lets the computed zoom drive the camera until the user zooms by hand, after which manual zoom is never overwritten.

A follow effect starts a requestAnimationFrame loop that calls lerpToTarget and draw until the camera arrives. When the theme turns motion off, it jumps straight to the target. A running flag and a cleanup cancel the loop, which is the usual way to tidy a side effect in React.

## Pointer handling, part one
Lines: 760-900
pointerToScene converts client coordinates to world coordinates through the camera, adjusts by half a tile or by the diamond offsets, and unprojects. Hover, click and edit drag all share it, so they cannot disagree. The gesture map is keyed by its JSON text so a new literal object each render does not restart a wheel stream. Refs hold the wheel gesture state and the touch start.

handleCanvasPointerDown records an active pointer, remembers a touch start for swipe gestures when the camera does not take it, and in edit mode hit tests the sprites and starts an EditDragState. Otherwise it passes the event to the camera. handleCanvasPointerMove applies a five pixel gate before a drag counts as moved, then computes the preview position as the start plus the scene delta and redraws. handleCanvasHover emits the hover event through the event bus under the name UI: followed by the event.

handleCanvasPointerUp in edit mode ends the drag. A real drag calls onMove and emits the move event. A press with no movement toggles selection and emits the select event. A background click clears the selection. Outside edit mode it finishes the camera drag, checks for a swipe and emits its mapped event, ignores a drag longer than five pixels, and then resolves a click by sprite rectangle first and by cell index second, emitting a unit click with the id or a tile click with x and y.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Pressed : pointerdown hit
Pressed --> Dragging : moved past 5px
Dragging --> Idle : pointerup emits move
Pressed --> Idle : pointerup toggles select
```

## Gestures, wheel and keys
Lines: 901-956
handleCanvasPointerLeave stops the camera drag and emits the leave event. applyZoom, applyPanDelta and cancelSinglePointer are callbacks that forward to the camera only when the camera is enabled, and applyZoom marks the zoom as manual. useCanvasGestures combines pointer, pinch and pan handling, and it is enabled whenever any interaction is in play.

The wheel needs a non-passive native listener, because React wheel handlers are passive and cannot call preventDefault, so the page would scroll while zooming. An effect adds it with addEventListener and passive false and removes it on cleanup. canvasWheelHandler passes the event to the camera handler when the camera is enabled or no wheel gesture is mapped, otherwise it feeds the wheel gesture object and emits the mapped event.

useKeyMapEvents turns the keyMap and keyUpMap into events at window scope. An effect focuses the canvas without scrolling when a key map exists, which is only a visible affordance.

## Render and how the crate uses it
Lines: 958-1080
Render branches come first: an error state with an alert icon and message, a loading state with a spinner and a translated message, and an empty state when there are no drawables and no JSX children, with a test id. The main tree provides the registry context, then a container Box holding the canvas with the pointer handlers, a context menu block, a role of img and a label, and the passthrough props. A visually hidden description follows.

In development builds only, a hidden test bridge with buttons lets Playwright trigger tile and unit events, guarded by a check of process.env.NODE_ENV. The minimap is overlaid at the bottom right and does not take pointer events. The JSX children mount in a zero sized hidden div so they can register their descriptors.

The file ends with a displayName and a default export. The Canvas molecule, defined elsewhere, selects this host for the default 2D mode, and the layer molecules and Draw atoms supply the nodes it paints.
