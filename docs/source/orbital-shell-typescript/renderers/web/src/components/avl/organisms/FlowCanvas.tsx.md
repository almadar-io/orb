## What this file is for
Lines: 1-100

This file defines FlowCanvas, which the header calls the version three UI projection canvas. The canvas is the app: nodes show rendered UI thumbnails drawn from render-ui effects, and edges show the events that connect screens. In the local view, which is the default, one orbital card shows and Tab moves between orbitals. In the world view every orbital card shows, and each card picks the state it shows from a dropdown in its header. The file sits in the avl organisms folder of the web renderer and is the host for the node and edge components in the molecules folder.

The imports are many. They include React hooks and Profiler, the xyflow hooks and types, a set of core package types, UI primitives, the sibling nodes OrbPreviewNode, TraitCardNode and SystemNode with their contexts, the OrbPreview component, graph builders from lib/avl-dependency-graph, lib/avl-trait-flow and lib/avl-preview-converter, the OrbInspector and AvlGraphCanvas siblings, wire validation, key map hooks, a logger and perf helpers. All of those are defined elsewhere.

A logger named almadar:ui:flow-canvas is created. NODE_TYPES maps preview and traitCard to their components, with an assertion to NodeTypes, and a debug log records its shape. The comment explains this check: if OrbPreviewNode is undefined at module load, because of a broken import or a cycle, React Flow falls back to its default node and the canvas shows empty white strips. EDGE_TYPES maps eventFlow to EventFlowEdge, and DEFAULT_EDGE_OPTIONS adds a closed arrow marker.

## Props and small types
Lines: 101-300

CanvasNode is an alias for a React Flow Node whose data is PreviewNodeData. NO_SYSTEM_MAP is an empty context value. TraitView is an exported interface with a lens, flow or traits, and a filter that is null or names a unit and its traits. isPreviewCard is a type guard on the node type string, and withCardWidth returns a copy of a node with a new card width, using nested spreads so the original is not changed. CanvasScope is a union of local and world. CanvasFocusChange and CanvasNodePlacement describe a focus change and a saved position.

FlowCanvasProps is a long interface with doc comments for about forty props. It covers the schema as an object or JSON text, mock data, sizes, a node click callback whose context has a level union that includes code and transition, a system map context and an event name typed with EventEmit, dependencies, trait view and its change callback, toolbar and resize flags, flow selection callbacks, a key map, a scene, focus callbacks, the starting level and orbital, editing options, event wiring, status, layout hints, deprecated props kept for compatibility, the persona, theme tokens, persisted node positions with their change callback, selection callbacks, a flag for an external inspector and a verify object. The tag notification in some doc comments marks callback props, and the deprecated ones say they are not used in version three.

## State setup in the inner component
Lines: 301-466

FlowCanvasInner is a plain function that destructures all props with defaults. It builds the node and edge type maps in useMemo at render time, not at module level. A long comment explains why: when the Vite dependency optimizer splits the package into several chunks, FlowCanvas and OrbPreviewNode can land in different chunks, a module level map would capture an undefined binding, and the canvas would render empty strips. Building the map inside a memo captures the resolved import.

The schema is parsed from JSON text with an assertion when needed. Flags say whether the level is trait-expanded or system. State holds the system search text, the wires only flag, the lens, the dependency selection, and an own trait view that is used unless a prop supplies one. The setter calls both the state and the optional callback. The code derives the trait lens and a filter set, flowLens, and a fit padding of 0.08 for the system map and flow frame, which show many small pills, and 0.25 for the other levels.

Scope, a focus request, the state chosen for each orbital and several refs follow. An effect copies focusedOrbital prop changes into the focus request. Screen size starts from detectScreenSize using the window width, with a safe fallback for server rendering, and a resize listener tracks it until the user picks a preset, which the override ref records. selectedNode and selectedPattern each have an internal state and a setter that also calls the host callback, which the comments call a single choke point so no call site misses the notification. patternSelectionValue is the context value that sets the node when a pattern is selected.

```mermaid
flowchart LR
A[Props] --> B[FlowCanvasInner]
B --> C[Graph memos]
C --> D[useNodesState]
D --> E[AvlGraphCanvas]
B --> F[Context providers]
```

## Building the graphs
Lines: 467-650

One memo builds the canvas graph by calling canvasViewGraph with the scope, focus, chosen states, view kind, mock data and other options, and, at the trait level, orbitalToTraitGraph for one card per trait. It is wrapped in perfStart and perfEnd calls that record counts. The next memos derive the system graph and filter its nodes by the search text and the wires only flag, dimming non matches with a style opacity. The dependency graph and reach set are computed with schemaToDependencyGraph and dependencyReach, and nodes and edges get roles and colors from the reach: selected, upstream, downstream or dim.

The flow lens builds a trait flow graph with traitFlowGraph, which needs behavior layers read from the dependency data through Object.fromEntries. Flow nodes get a role from the neighbors of the selection, and flow edges get a stroke and a label only when they touch the selection. A summary of unit and wire counts follows. activeNodes and activeEdges choose the right set with a chain of conditional expressions over dependency lens, system level, flow lens, trait level and the default canvas. They feed useNodesState and useEdgesState, which return the state, a setter and a change handler.

The long effect at the end synchronizes nodes and edges when the view or schema changes. The comment explains the order: the two stores are separate zustand stores, so edges are cleared first so no edge refers to a node that is about to disappear, then nodes are set, overlaid with saved positions for the world view and saved widths, then edges. A viewport description is compared with the last fitted view by canvasViewChanged, so a fit is queued only when the view changed, which keeps the user's zoom after a workspace update.

## Fitting, focus and handlers
Lines: 651-900

fitGraph uses legibleFitViewport to compute a viewport that keeps chips readable, falling back to fitView. A ResizeObserver effect refits on resize when fitOnResize is set, throttled with requestAnimationFrame, and the cleanup cancels and disconnects. An effect runs the queued fit once useNodesInitialized reports true, either centering on one orbital or fitting the whole graph.

visibleEdges filters out any edge whose source or target is not in the node set, which the comment calls defense in depth. focusOrbital and stepFocus move the focus with modular arithmetic that wraps around the list. The state options for an orbital are cached in a Map held in a memo, and chosenStateOf returns the picked state while it still exists, else the initial state. An effect reports focus changes through onFocusChange. statePicker is the context value for the card dropdowns. Choosing a state clears the selections.

handleNodeClick returns early at the trait and system levels, since there the meaningful click is inside a trait card, then it focuses the orbital in the world view and reports a code level click for a card with a trait or an overview click otherwise. handleKeyDown, attached on the document in an effect with a cleanup, handles Escape and Delete or Backspace, but ignores keys typed into inputs. handleCanvasKeyDown moves between orbitals with Tab and Shift Tab and lets Escape hand focus back. handleConnect turns a handle to handle drag into an event wire after checking payload compatibility with validateWire and emitting a warning event. placementsOf merges the current cards' placements over the saved ones so a local view never erases the others, and handleNodeDragStop reports them. An effect follows verification runs and shows the reached state on the card. handleCardWidth stores a resized width. The screen size helpers include a type guard isScreenSize that narrows a string. traitCardSelectionValue turns trait card clicks into node click callbacks with level transition.

## Context value and the provider tree
Lines: 901-1025

showOrbitalNav says when the orbital navigator shows. systemMapValue is a memo that merges the host's map with a live preview function that renders an OrbPreview of one orbital when the preview flag is true and no renderPreview was supplied, and adds the open traits event and a selectDependency function that reports a flow unit, emits an event and toggles the dependency selection. useOpenTraits, useKeyMapEvents and the selected dependency values complete the setup.

The returned tree nests nine context providers, one inside the next: screen size, tools, the state picker which is null at the trait and system levels, verification, card width, system map, element edit access, pattern selection and trait card selection. Context providers like this give every node in the canvas access to host provided values without props. Inside is a frame Box and, when the toolbar flag is true, the top bar. For the system level it shows a segmented control for the events and dependencies lenses, a search Input, and, for the dependencies lens, a summary, optional open buttons that emit events with typed payloads and a color legend.

## Toolbar variants
Lines: 1026-1176

The rest of the toolbar is a chain of conditionals. The system level also shows a summary and a wires only toggle. The orbital navigator shows previous and next icon buttons, a Select of orbital names and a local or world scope switch. The trait level shows the flow or traits lens switch. With the flow lens it shows a summary using a reduce over the units, a button to show the selected unit's traits, which sets a filter, and a legend. With a filter it shows the filter and a clear button. Otherwise it shows the orbital name and a count. A final fallback shows the overview.

Screen size controls follow, shown unless the level is system or the flow lens. On narrow screens a single Select appears, and above the sm breakpoint a segmented button group appears. Both call applyScreenSize, which records the user's choice and refits on the next animation frame.

## The canvas, the inspector and the wrapper
Lines: 1177-1260

The main row holds the canvas and the inline inspector. The canvas Box has a tab index so it can take keyboard focus, and the handler for Tab. Inside, AvlGraphCanvas receives the nodes, the filtered edges, the type maps, the default edge options, all the change and click handlers, the fit padding, the compact flag, whether nodes can be dragged, which is only in the world scope, and selectable elements.

When externalInspector is false and a node is selected, an OrbInspector shows. On small screens it is a fixed overlay with a backdrop that closes it, and from the lg breakpoint it returns to an inline sibling. The closing tags unwind the providers.

The exported FlowCanvas is a React.FC that wraps FlowCanvasInner in a Profiler, which reports render timings to profilerOnRender, and in a ReactFlowProvider, which the xyflow hooks need. The last line sets displayName. AvlCosmicZoom and AvlOrbitalsCosmicZoom, in this folder, both render FlowCanvas, as their sources show.
