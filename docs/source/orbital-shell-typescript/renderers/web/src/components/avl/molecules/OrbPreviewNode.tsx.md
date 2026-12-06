## What this file is for
Lines: 1-74

This file defines OrbPreviewNode, a React Flow node that renders a real OrbPreview inside a card. The header says the canvas is always live and editable like Figma: clicking any rendered element selects its pattern and shows its props in the TransitionPanel, with no edit mode toggle. The card header is the drag handle for React Flow, and the content area passes clicks through to the pattern elements. The file sits in the avl molecules folder of the web renderer and is the largest file there.

The imports are long. They bring in React hooks and createContext, several xyflow pieces including Handle, NodeResizeControl and useReactFlow, many types from the core package, with the runtime functions isInlineTrait, isPageReference and toPayloadValue, plus UI primitives, drag and drop hooks from useCanvasDnd, and many helpers from lib files for geometry, design classes, edit focus, wire validation and pattern resolution. All of those are defined elsewhere. A function entityNameOf, declared between imports, returns the name of an entity reference that is a string or an object with a name, using the in operator to narrow.

Two loggers are created, one named almadar:ui:nan-coord and one named almadar:ui:orb-preview-node. A debug log at module load records whether OrbPreview is defined, a check for import order problems that the comment explains in detail.

## Contexts and static tables
Lines: 75-201

ScreenSizeContext is a context with the default tablet. Two constants set the card width range. SelectedPattern is an exported interface that describes a clicked element: the pattern type, an optional id, the node data, the source trait, a bounding rect, a multi selection, the offset in the parent, the element's own address as an EditFocus and the addresses of all selected elements.

PatternSelectionContext holds the selection and a select function. CanvasToolsContext holds a readonly list of enabled tools with all tools as the default. CanvasStatePicker is an interface of three functions the host gives each card for the state dropdown, with its own context that can be null. CardVerdict and CanvasVerify describe verification results and controls, with CanvasStepReached for a step a run took. CanvasCardWidthContext provides a function that stores a resized width. Contexts like these are how the canvas host injects behavior into nodes it does not render directly.

VERDICT_VARIANT maps each status to a badge variant. PatternInstanceDragData is an interface with an index signature typed EventPayloadValue so it matches EventPayload when passed to useCanvasDraggable, as its comment explains. roleColors takes a state role and returns border and dot colors, read at render time because the theme module may not be initialized when this one loads. LAYER_ORDER and LAYER_LABEL_KEYS list layers. layerColorOf builds the layer color table lazily on first use with the nullish assignment operator, for the same reason.

```mermaid
flowchart LR
A[FlowCanvas] -->|provides| B[Contexts]
B --> C[OrbPreviewNode]
C -->|select| D[PatternSelectionContext]
C -->|emit| E[Event bus]
```

## Handles and the mock payload
Lines: 202-337

TARGET_HANDLE_STYLE is a style object. eventHandleStyle takes an event source and returns the style of its handle. It checks that the position hint is finite with Number.isFinite, warns through the logger when it is not and falls back to 0.5, and positions the handle as a percentage of the height.

buildOrbitalSchema finds one orbital by name in a full schema and returns a copy of the schema with just that orbital and a new name, or the schema itself when it is not found. The spread operator copies the schema's other fields.

generateMockPayload builds sample event data. The long comment explains why: the transition preview card fires an automatic INIT without payload, so bindings like at payload dot x would resolve to nothing and show an empty preview. The function reads the trait's declared payload schema and makes a value per field. valueForType is a closure that strips a trailing exclamation mark, matches an array type with a regular expression, and then handles array, entity, entity names, and simple types through a switch that gives Sample, 1, false, an object or the current time as an ISO string. setByPath walks dotted paths and creates nested objects on the way. A loop fills each field, preferring real values from the linked entity's first row for dotted field names with primitive types.

## Substituting bindings and building the transition schema
Lines: 338-585

substitutePayloadBindings replaces at payload references in a list of effects. It defines a type guard isPayloadObject, a getByPath function and a recursive replaceValue that handles strings starting with at payload, arrays and plain objects, and leaves the original literal when a path is unknown, so no values are invented. The comment notes the effects are a JSON like tree, so the code converts them with toPayloadValue, substitutes and asserts the result back to the Effect array.

findEmitContract finds a declared emit by event name. elementIn finds a rendered element by its data-pattern-path attribute using CSS.escape and optionally filters by the trait that drew it. sameElement compares two focus addresses. DropContainer is a type alias for an address and elementAddressOf returns it only when all parts exist. renderedElementAt uses document.elementsFromPoint to find the topmost rendered pattern under a point, looking through the canvas chrome. embeddedClosure computes the set of a trait and every trait it embeds, transitively, by repeating a scan with collectEmbeddedTraits until no new names appear.

buildTransitionSchema clones an orbital with structuredClone, finds the target trait and transition, and keeps only the effects that preview well: render-ui effects, with portal slots such as modal and drawer rewritten to main so the card can size to its content, and set effects that write to entity bindings. It then replaces the trait's state machine with a single preview state that fires INIT with those effects after payload substitution, and clears emits and listens. Afterwards it keeps only the embedded closure of traits and narrows the pages to bindings of kept traits, setting the linked entity explicitly. The long comments explain each of these choices.

```mermaid
flowchart LR
A[Full schema] --> B[Clone orbital]
B --> C[Keep render-ui and set]
C --> D[Mock payload]
D --> E[Single preview state]
```

## Selection styles and geometry
Lines: 586-754

SELECTION_STYLES is a CSS string for the cursor, the drag active outlines and the drop indicator. The comment says outlines on the pattern wrappers do not work because those wrappers use display contents and have no box, so the highlight is an overlay drawn by JavaScript.

RectLike is a plain rectangle interface. absUnion returns the viewport box of an element, or, when the element has no own size, the union of its descendants' boxes by recursion. childPosition parses a path such as root.children.2 with a regular expression into a parent path and index. InsertionTarget and SelectedLayout are interfaces. measureLayout returns null unless the element accepts children, and otherwise collects the direct children's rects, the layout axis and the computed alignment and spacing.

rectRelativeTo converts a viewport box into the container's local coordinates by subtracting the container's origin and dividing by the zoom, because the node sits inside the React Flow zoom transform. offsetInParentOf and parentBoxOf compute where an element sits within its parent pattern's padding box, using clientTop and clientLeft to skip borders. resolveLayoutAxis reads flexDirection from computed style.

## The component start
Lines: 755-900

OrbPreviewNodeInner is a React.FC of NodeProps with the usual cast of data to PreviewNodeData. It reads contexts and hooks, creates a ref to the content element and many pieces of state: hover, playing, selected paths and focuses, extra rects for multi selection, a marquee, guides and measures, selected rect, address, layout and scale, and a hover rect. A ref called suppressClickRef records that a drag has just finished.

The comment says the card is paused by default, as an edit surface first. Derived values follow: the role colors, event sources, layer color, expansion state, status flags, the state dropdown options built in a memo with a Live state option first, and the verification step shown by the chosen option. The orbital schema is a memo: for an expanded card with a transition it builds the transition schema, else the plain orbital schema.

## Selecting elements
Lines: 901-1119

The next block turns clicks and keys into selection changes. focusOfElement derives an EditFocus from an element and adds the node's transition. selectPatternElement is a large callback. It clears the pattern-selected class from previous elements, then for a new element it computes its rect, layout, spacing scale, address and the paths and focuses of a multi selection, and calls the select function from context with a full description. It also emits UI:ELEMENT_SELECTED on the event bus with a spread focus, whose comment explains the spread is what makes the object assignable to EventPayload without a cast. With null it clears all state and emits a null focus.

pickElement handles shift click in the multi select tool by adding or removing an element. handleContentClick stops propagation and picks the closest data-pattern ancestor. handlePausedClickCapture runs in the capture phase so that, while paused, a click selects and never reaches the rendered control. It ignores the overlay's own controls and text being edited, and it honors the suppress flag after a marquee. swallowWhilePaused blocks form submits.

handlePausedKeyDown makes keys edit the selection like Figma. Delete is left to the canvas. Clipboard keys pass through. Shift 1 and Shift 2 fit the view to everything or to the selection using fitView and fitBounds. Escape or Shift Enter selects the parent, Enter selects the first child, Command D duplicates, Shift A wraps in a stack, and arrow keys move the element among siblings by emitting pattern move events. Embedded elements use a structure edit event instead, since a path on the card cannot name their place.

## Clipboard, hover and class edits
Lines: 1120-1311

clipboardPaths and copySelection read the selected nodes from the schema and write them to the clipboard under a custom type and as plain text. handleInlineText wires double click text editing through the useInlineTextEdit hook. handleCopy, handleCut and handlePaste implement the clipboard tool: cut also emits a delete event, and paste computes a target, into a selected container, after the selection or at the end of the root, and emits UI:PATTERN_PASTE with the patterns as JSON.

measureFromSelection computes the Alt hover distances with distanceLines. A useEffect adds a keyup listener while measures show, and returns a cleanup that removes it, which clears them when Alt is released. handleContentMouseMove updates the hover rect and handleContentMouseLeave clears it.

A ref selectedAddressRef is updated on each render, and an effect keyed on the schema resets the overlays and, after requestAnimationFrame, measures the same element again, so selection survives an edit. selectedClasses is a memo that resolves the selected element's className from the schema as a list, or null when it is a binding. editAccess comes from a context that says what the host lets the user change. handleClassesChange emits UI:PROP_CHANGE with local scope and a full selection address.

```mermaid
stateDiagram-v2
[*] --> Paused
Paused --> Selected : click capture
Selected --> Selected : arrow or Enter
Selected --> Paused : Escape at root
Paused --> Playing : play toggle
Playing --> Paused : pause toggle
```

## Dropping, marquee and absolute moves
Lines: 1312-1581

The drag and drop state comes from useCanvasDragKind. resolveInsertion takes a cursor point and finds the rendered element, walks up to the nearest container that accepts children, and falls back to the root for dead space. It measures the direct children's rectangles with absUnion and uses computeInsertionIndex to pick an insertion index from the cursor and the axis. resolveL2Path returns the parent path, the index and the container address. trackInsertion shows an insertion line while a pattern is dragged across the card.

A memoized l2Target and the useCanvasDroppable hook register the card as a drop target for patterns, instances and behaviors. A stable ref object reorderDataRef is mutated in place at pointer down, which the long comment explains avoids a timing race, since dnd-kit reads the data at drag end.

startMarquee tracks pointer moves on the window, draws a marquee from the origin and, on release, selects the root children it touches using marqueeHits. startAbsoluteMove drags a selected absolute element, translating it while snapping to sibling and parent edges with snapMove, showing guides, and on release writing the new position classes through handleClassesChange and withPosition. Both functions register window listeners and remove them on pointer up.

handleContentPointerDown picks which gesture starts: absolute move, marquee, or the reorder drag. setContentRef is a callback ref that fans the element to the content ref and the two dnd-kit registrations.

## Borders, drop zones and card chrome
Lines: 1582-1800

The border color comes from a chain of conditions: running, error, success, hover or focus, or the role color. The L1 drop zone registers a second droppable for overview cards, disabled once the card is expanded.

The returned Box is the card, with a wrapper class, the border computed above, a width from the data or the screen preset and a glow when a pattern is dragged over. A style element injects SELECTION_STYLES. For overview cards, a preview badge shows always, a hover hint says double click to open, and a drop hint shows while dragging. While running, another style element defines keyframes for a pulse and a spinner. An error shows a badge with a warning icon. A color band shows the layer color.

## Header controls
Lines: 1801-1859

The header is the drag handle. It shows a colored dot, the orbital name and entity name, an optional state Select with grouped options whose change calls statePicker.choose, and, when a verification step is shown, a verdict Badge and icon buttons that emit UI:CARD_VERIFY_STEP, _TRAIT, _PAUSE and _STOP events with the orbital and trait. A play and pause toggle comes next, and up to three event source chips show their labels with a tooltip that names the pattern, the event and the payload fields.

The content Box that follows is the interactive preview region. It uses the callback ref and classes that include nodrag and nopan, so React Flow does not move or pan the canvas from inside it, as the comment says. Its handlers depend on playing: when playing, a plain click handler runs, otherwise the capture handlers for click, keys, submit, double click, copy, cut and paste run. Mouse and pointer handlers drive hover, drag start and insertion tracking.

## Overlays and the preview
Lines: 1860-1955

Inside the content area, overlays are drawn: a dashed hover outline, an insertion line, outlines for extra selected elements, the marquee, the DesignGuidesOverlay and the DesignSelectionOverlay. The selection overlay receives classes only when the card is not playing, is expanded, has the designHandles tool and the host says className is editable. A label shows which behavior the selected element is part of when the host reports one.

If an orbital schema exists, an OrbPreview renders it in isolation with automatic height and the paused flag set from the playing state, inside a Box with a minimum height from the preset. Otherwise a message shows that there is no preview.

## Resize control, handles and exports
Lines: 1956-1994

A NodeResizeControl on the right edge uses a line variant with minimum and maximum widths, a shouldResize check that only allows horizontal changes, and an onResizeEnd that calls the width callback with the rounded width, which the host persists with the position. A target handle sits on the left. A default source handle shows on the right when there are no event sources, otherwise one source handle per event source with an id and a tooltip.

The exported OrbPreviewNode is the inner component wrapped in React.memo. Two debug log calls take a function that builds the logged data, which avoids work when debug logging is off. The molecules index re-exports OrbPreviewNode and ScreenSizeContext, and other contexts defined here are used by FlowCanvas, which this file's comments name as the provider.
