## What this file is for
Lines: 1-79
OrbitalSceneCanvas is a React component for canvas-style patterns: a learning instrument, a diagram, or a 2D game canvas. The header says the mapping and drawing are done by orbital-canvas compiled to WebAssembly, the same mapper and renderer the native shells use. The host only sizes the surface, forwards pointer input in CSS pixels and emits the events the renderer queues. It is the 2D sibling of OrbitalCanvas3D in the same folder.

OrbitalSceneCanvasProps is generic in P, constrained to PatternType, so config is typed PatternConfig of P. The comments on width and height, fillContainer, minHeight, ready and callbacks explain the layout modes and that function props are routed back by name. QueuedEvent is an event name and a payload. SemanticView describes one node of the accessibility tree the canvas exports, with role, name, value, focus, caret, selection, a rect in CSS pixels and more. AccessActionName is a union of four actions, and KeyModifiers is four booleans. EDITING_KEYS is a ReadonlySet of keys a focused text field hands to the program.

```mermaid
flowchart LR
A[Props] --> B[OrbitalSceneCanvas]
B --> C[KernelSceneCanvas view]
C --> D[SemanticView tree]
C --> E[QueuedEvent list]
```

## Style and tree helpers
Lines: 80-175
AuditedCanvas is an intersection type adding an optional orbitalContrastAudit function to the canvas element, so accessibility tools can ask for contrast results. CHECKED_ROLES is a Set. headingTag turns a level into one of h1 to h6, defaulting to h2, and its return type is an indexed access of the as const tuple. hiddenStyle returns CSS properties that place an element at the node's rect but make it transparent and non-interactive, so assistive technology can see it while the canvas gets the pointer.

scrollShift compares two trees. If they have the same length and differ only by one common offset in rect position, it returns that shift and the set of moved ids; otherwise null. It strips the rect with object rest destructuring, compares the rest with JSON.stringify, and compares sizes in hundredths to avoid float noise. This lets the mirror move with a CSS transform on scroll instead of rebuilding. utf16Offset converts a count of Unicode scalar values into a UTF-16 offset by iterating the string with for of, which steps by code point. modifiersOf maps a keyboard event to KeyModifiers. MirrorHandlers lists the callbacks the mirror uses, plus latest, which reads the newest tree when an event arrives. syncField sets an input's value and selection from the node, since the program's buffer is the truth.

## The text and semantic mirrors
Lines: 176-390
TextMirror renders a hidden input or textarea for a focused textbox node, so the browser's own text input, including composition for languages like Japanese, works with the canvas program. It uses useRef for the field and a composing flag, useLayoutEffect to sync the field from the node unless composing, and useCallback for resync, which re-syncs on the next animation frame. A beforeinput listener intercepts insert and delete input types, forwards them as text or key calls, and calls preventDefault so the program, not the browser, edits the text. The composition handlers forward the in-progress text.

SemanticMirror renders the accessibility tree as hidden DOM. A Map of elements by id supports a layout effect that applies a scroll shift as a CSS transform and an effect that focuses the element for the focused node. A curried bind function is a ref callback. useId gives a stable list id, and option nodes with an owner are grouped into listbox containers. renderNode branches on the role: focused textbox, heading, text, img, link, or a generic div with ARIA attributes, key handling for combobox, Enter, space and slider arrows, and focus and click handlers that call onAccess. The top-level return maps nodes, grouping options under their owners.

```mermaid
flowchart LR
A[SemanticView list] --> B[SemanticMirror]
B --> C[TextMirror]
B --> D[hidden ARIA elements]
B --> E[listbox groups]
```

## Component state and the view lifecycle
Lines: 391-450
WHEEL_LINE_PX is 16 and wheelFactor zooms by ten percent per hundred pixels of delta. The component destructures props, keeps a ref copy of the ready prop, and gets the engine's sceneCanvas factory from a context. Refs hold the container, canvas, view, guard, draw callback, tree JSON, semantic lists and the shift function. State holds ready, the semantics and an error.

The first effect creates the view from the factory, as in the 3D file. If the component was disposed before the promise resolved, the late view is freed through a fresh guard. On success it stores the view and installs the contrast audit function on the canvas. The cleanup frees the view and resets all tree state.

## Events, tree refresh and the frame loop
Lines: 451-540
flush asks the view for queued events as JSON, parses them with an unchecked cast to QueuedEvent array, and for each event calls a named callback if one exists or else emits on the event bus with a UI: prefix. refreshTree reads the semantic tree JSON, skips unchanged text, and either applies a scroll shift or replaces the state. Refs hold the latest versions of these closures so the long-lived frame loop always calls the newest one.

The loop effect runs requestAnimationFrame. Each tick calls frame, which reports whether animation is moving, renders when pending or moving, refreshes the tree, marks the scene drawn when the program says it is ready, and flushes events every frame. It stops if the guard is dead. Further effects send the scene JSON, built with useMemo from config, the routed callback names and the theme, and the reduced-motion setting.

```mermaid
sequenceDiagram
participant L as Frame loop
participant V as View
participant B as Event bus
L->>V: frame and render
L->>V: semanticTree
L->>V: takeEvents
V->>B: UI events
```

## Resize, input and the rendered output
Lines: 541-680
The resize effect measures the container, scales the canvas by device pixel ratio and tells the view, using a ResizeObserver. The key effect tracks held keys and emits mapped events, but skips events whose default was already prevented. The wheel effect, registered with passive false, converts line or page deltas to pixels, offers the wheel to the view, and otherwise tries a zoom toward the pointer. The send function forwards pointer kinds and double taps to the view, then flushes events and requests a redraw.

mirror is created once with useMemo. Its guarded helper runs a call on the view through the guard and then flushes, refreshes the tree and redraws; the handlers call accessAction, textInput and keyInput on the view. The JSX is a container whose style depends on the fill mode, a canvas with pointer handlers that is hidden from assistive technology when the semantic mirror exists, the mirror itself, and an error overlay. The canvas stays mounted through an error because the view is bound to that element.

The canvas pattern components in the renderer, defined elsewhere, mount this component for scene patterns.
