## What this file is for
Lines: 1-89
This file converts an OrbitalSchema into the nodes and edges of the FlowCanvas, a React Flow diagram where each orbital is a card that shows its live UI or a screen picked from a dropdown. The header says it extracts render-ui pattern configs from transitions and finds interactive elements, buttons and links, that fire events, so an edge can start at the specific element that triggers a transition.

The imports are React Flow's Node and Edge types, many schema types from core, three pattern helpers from core's patterns module, getStateRole, collectEmbeddedTraits and the event wires function. ViewLevel is a union of three level names. ScreenSize is a union of mobile, tablet, laptop and wide, and SCREEN_SIZE_PRESETS is a Record from each size to a width, minimum height, translation key and icon. A Record keyed by a union forces an entry for every member. detectScreenSize maps a viewport width to a preset with breakpoints at 640, 1024 and 1440 pixels, matching a responsiveness audit.

## Data types for nodes and edges
Lines: 93-328
PatternEventSource describes one interactive element: the event it fires, its pattern type, an optional label, a path in the pattern tree, a vertical position hint between zero and one, and optional payload fields. RenderUIEntry is a slot and pattern pair.

PreviewNodeData is a large exported type alias. The comment explains why it is an alias and not an interface: a closed type alias stays assignable to React Flow's Record bound for node data while every field is declared. Its optional fields serve several card kinds: a card showing a picked state, a designer screen card, a trait card, a system orbital, a band, and dependency units and columns. The kind field is a union that tells renderers which variant they have. Two underscore fields carry the full schema and mock data to renderers. EventEdgeData has an index signature plus the event name, state names, a backward flag, a cross-orbital flag and trigger info.

## Constants, accessors and event sources
Lines: 330-560
OVERVIEW_GAP_X, OVERVIEW_GAP_Y and CARD_CHROME_Y set spacing between cards. computeSpacing takes a screen size defaulting to wide and returns the cell size as the preset's width plus a gap, and its minimum height plus chrome plus a gap. Defaulting to the widest preset means old callers cannot overlap. EVENT_FIRING_PATTERNS is a Set of pattern names.

Small accessor functions read the schema defensively. getOrbitals defaults to an empty array with the nullish operator. getTraits normalizes a trait entry that may be a string, a ref object or a trait, using typeof and in checks and type assertions. getStateMachine returns the states and transitions or null. getEntityInfo handles a string or object entity. getPages turns page entries into route strings. getEmits and getListens turn entries that may be strings or objects into event names. extractRenderUI asks core's renderUiEntriesOf for every render-ui in an effect list, nested ones included, and extractEffectTypes collects the first element of each effect array into a Set.

findEventSources recursively scans a pattern config with a depth limit of ten. For an element with a type, it reads the props the registry declares as event outlets and the items of event-list props, collecting string event names. For each event it records a source with a position hint, the sibling index over the sibling count, clamped between 0.1 and 0.9. It recurses into children and into named props that hold a nested pattern. collectEventSources runs it over each pattern and removes repeats by event name. detectStateRole counts transitions per state and calls getStateRole.

```mermaid
flowchart LR
A[Effect list] --> B[extractRenderUI]
B --> C[findEventSources]
C --> D[collectEventSources]
D --> E[PatternEventSource list]
```

## Wires and the overview graph
Lines: 562-728
extractTraitWires asks traitEventWires for the wires the runtime delivers, then filters them by scope. A wire is cross-orbital when its emitter and listener orbitals differ. A Set of keys, built with a special separator character, removes duplicates at the grain the scope needs.

schemaToOverviewGraph builds one node per orbital. The column count is the orbital count for a pipeline hint and the ceiling of the square root otherwise. For each orbital it finds the INIT transition with render-ui across traits, falling back to the first transition that has one, using nested loops with break. It collects event sources and adds payload fields by matching each source's event to an event in a trait's state machine. The node gets a type preview, a grid position and data about the entity, traits, pages and status. Cross-orbital wires become edges of type eventFlow, and each uses the source node's event source as a handle when one exists.

## Card states
Lines: 730-900
UITransitionEntry is an internal record of a transition with its trait context. collectUITransitions lists transitions that paint at least one render-ui, for traits that pass a filter function given as a parameter. CanvasStateView is transitions or screens. LIVE_STATE is the string live. CanvasStateOption, CanvasStateGroup and CanvasStateOptions describe the dropdown entries.

opensApp tests whether a transition is the INIT fired from the trait's initial state. collapseToScreens merges transitions whose render output is identical, keyed by the trait name and the JSON of the patterns, and records every event that shows the screen. Different renders of the same state stay apart.

stateOptionsFor turns entries into options. Labels name the trait only when several traits appear, and a state shown by several renders gets its event appended. Guarded arms with the same trait, event, from and to get a hash and a number suffix and a guard label. Each option carries a PreviewNodeData with the transition's details, patterns, role, effect types and guard. The doc comment that ends this part introduces stateOptionsOf, defined in the next part.

## Choosing and playing states
Lines: 901-963
stateOptionsOf builds the options a card can show. It finds the orbital, collects embedded traits, which draw inside another screen and are not states of their own, and builds the own options from traits with no source behavior. It then groups traits that came from imported behaviors by alias and builds one group for each.

initialStateOf picks the state a card opens on: an INIT render from its own options, then from a group, else the first, else the live state, using the nullish operator to chain the choices. PlayedStep names a transition a verification run played. optionForPlayedStep finds the option for exactly that transition, else the trait's first screen of the state reached.

## The canvas view
Lines: 965-1036
CanvasViewport records what the viewport frames, and canvasViewChanged compares two of them. It is true when none existed or any field differs, so a schema update alone does not refit the view. CanvasViewOptions holds the scope, the focus, each orbital's choice and the layout options.

canvasViewGraph starts from the overview graph, records world positions with Object.fromEntries, and chooses the focused orbital. For each node it picks the chosen or initial state, merges that option's data into the node and marks the focused node. For a local scope it returns only the focused card at the origin and no edges. For a world scope it keeps an edge's source handle only when that card shows an element that fires the event.

```mermaid
flowchart LR
A[schemaToOverviewGraph] --> C[canvasViewGraph]
B[stateOptionsOf] --> C
C --> D[nodes and edges]
```

## System map and trait graph
Lines: 1038-1248
Constants set trait card spacing and SYSTEM_CHIP, the chip size and gaps. schemaToSystemGraph builds the cosmic system map. It groups cross-orbital wires into pairs of source and target with their events, and records the events of each orbital. Connected orbitals are laid out by longest-path layering: each round pushes a target one layer beyond its source, and the loop stops after as many rounds as there are orbitals, so a cycle cannot grow forever. Chips for connected orbitals flow left to right by layer, under a band label. Orbitals with no wires sit in a grid below, sized for a landscape ratio. Edges are one per orbital pair, labelled with the joined events.

orbitalToTraitGraph builds one card per trait of an orbital in a grid, with its transitions, emits, listens and linked entity, and the intra-orbital wires as edges with handles named by event. The unused mockData parameter is prefixed with an underscore, and a comment says it keeps call sites uniform. The FlowCanvas components elsewhere call these functions, and the node renderers read PreviewNodeData.
