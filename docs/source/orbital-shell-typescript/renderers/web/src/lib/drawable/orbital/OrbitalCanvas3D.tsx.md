## What this file is for
Lines: 1-28
OrbitalCanvas3D is a React component that draws a canvas pattern in 3D mode. The header says the drawing is done by orbital-canvas, a WebAssembly renderer, on the GPU device the page's GpuHost shares. The host only reads its surroundings, meaning the theme's CSS, the element size, and pointer and keyboard input, and emits the scene's declared events. Mapping, drawing, the orbit camera and picking belong to orbital-canvas.

The file starts with the use client directive for frameworks that split server and client code. It imports React hooks, the logger, core types, the kernel wire type KernelCanvas3D, event bus and translation hooks, theme helpers, and the sibling viewGuard and gesture helpers. Pattern3D is a union of four pattern names that this renderer handles.

## Props and wire shapes
Lines: 29-65
OrbitalCanvas3DProps is generic in P, constrained to extend Pattern3D, so the config prop type PatternConfig of P follows the chosen pattern. Props include the drawables list, click callbacks, series names, event names for tile and unit clicks, key maps, a gesture map, and edit-mode callbacks for select and move. PickJson describes the JSON the view returns from a pointer release: a unit, tile, select, move or shape pick, all optional. A module logger is created for the namespace almadar:ui:orbital-canvas3d.

## State and lifecycle
Lines: 66-124
The function component destructures its props and gets the kernel engine from a context, taking its canvas3d factory. Refs hold the container, the canvas, the view, a guard and a draw function. The initial error state is a message when no factory exists. The theme comes from a hook and is combined with series colors in useMemo, keyed by a joined string so a new array with the same content does not recompute.

The first effect calls the factory with the canvas element, which returns a promise of a view. A disposed flag handles the case where the component unmounted before the promise resolved: the late view is freed through a fresh guard. Otherwise the view is stored and ready is set. The cleanup frees the held view and resets ready.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Ready : factory resolved
Waiting --> Failed : factory rejected
Ready --> Waiting : unmounted and freed
Ready --> Dead : renderer trapped
```

## Frame loop and scene updates
Lines: 125-198
Once ready, one effect runs a requestAnimationFrame loop. Each tick calls view.frame through the guard, which returns whether damping is still moving the camera, and calls view.render only when a redraw is pending or the camera is moving. The drawRef function sets the pending flag, so other effects can ask for a redraw. The loop stops when the guard is dead, and the cleanup cancels the frame.

The scene is sent as JSON text. A useMemo builds nodeJson from the config, the pattern and, when drawables exist, the drawables with colors resolved against the theme through resolveDrawableColors. Another effect calls view.setScene with the scene and theme JSON and clears the error on success. A reduced-motion effect and a resize effect follow: fit measures the container, scales the canvas by the device pixel ratio, resizes the view, and a ResizeObserver repeats it.

```mermaid
flowchart LR
A[props and theme] --> B[nodeJson]
B --> C[setScene]
C --> D[drawRef pending]
D --> E[frame loop render]
```

## Keyboard, wheel and pointer input
Lines: 199-310
The key effect keeps a Set of held key codes so repeats do not refire, and emits events on the event bus with a UI: prefix through the key map helpers. The wheel effect registers a non-passive listener, since a passive one cannot call preventDefault. It first offers the wheel to the camera, and otherwise feeds a wheel gesture accumulator and emits a mapped event. The gestures value is memoized by content for a stated reason: a fresh literal each render must not restart a wheel stream.

The returned JSX has a container div and an absolutely positioned canvas. Pointer down captures the pointer and notifies the view. Pointer move reports to the view and marks a swipe as taken when the camera moved. Pointer up asks the view for a pick as JSON, parses it, and chooses one outcome: a swipe event, a selection, a move, a shape click, a unit click or a tile click, in that order of an if-else chain. The canvas stays mounted through an error, since the view is bound to the element.

The orbital canvas dispatch code in this folder and the canvas pattern component, defined elsewhere, render this component for 3D mode.
