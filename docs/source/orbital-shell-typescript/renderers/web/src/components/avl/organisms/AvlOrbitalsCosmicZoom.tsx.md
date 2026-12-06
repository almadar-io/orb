## What this file is for
Lines: 1-29

This file defines AvlOrbitalsCosmicZoom, which the header describes as the whole app, drillable. Level one is the system map, a FlowCanvas at the system level with one chip per orbital and the event wires the runtime delivers between them. Level three shows an orbital's traits as state machines, and level four shows one transition as circuits that a host can play. Every level is the same canvas, so pan, wheel zoom and fit behave as on the design canvas. The file sits in the avl organisms folder of the web renderer.

The imports are React hooks including useReducer, the EventEmit and OrbitalSchema types from the core package, parseTraitLevel, transitionPlayback and their types, pressableProps and RangeSlider, the reducer and helpers from lib/avl-zoom-state, AvlTransitionDetail, UI primitives, FlowCanvas with a TraitView type from the sibling file, and several types. Those pieces are defined elsewhere.

## Props
Lines: 30-69

AvlOrbitalsCosmicZoomProps documents many optional fields. The schema may be an object or JSON text. There are layout fields, a highlighted orbital, an onOrbitalSelect callback, a renderOrbitalPreview function for the hover card and several EventEmit typed event names, for opening code, opening a behavior, previewing, stepping, playing, pausing and stopping. Each of these types carries the payload shape of its event. The dependencies field feeds the Dependencies lens, scene is a readonly list of played steps, and playing says whether the host is continuously playing. LEVEL_BOX is a style object of insets and padding shared by the levels.

## State and navigation
Lines: 71-157

The component destructures its props with defaults and parses the schema in a memo, using JSON.parse with an assertion when it is a string. A useReducer holds the zoom state, with zoomReducer and initialZoomState defined in another module. The reducer pattern means state changes go through named action objects such as JUMP_TO_TRAIT_CIRCUIT, SELECT_TRAIT and ZOOM_OUT. The trait view, which is a lens and a filter, is kept in useState and reset by an effect whenever the selected orbital changes.

handleSelect dispatches the jump and calls onOrbitalSelect if given. The systemMap context value is built in a memo using conditional spreads, so each optional field is present only when the prop was passed. handleCanvasNodeClick receives a context object from FlowCanvas and, only for transition level clicks that carry a trait and index, dispatches SELECT_TRAIT and ZOOM_INTO_TRANSITION and then dispatches ANIMATION_COMPLETE in a microtask with Promise.resolve and then. handleZoomOut does the same for ZOOM_OUT. handleBreadcrumbClick computes how many levels to go up from the order of levels and dispatches ZOOM_OUT that many times.

An effect adds a window keydown listener for Escape when the level is not the application level, and removes it in the cleanup.

```mermaid
stateDiagram-v2
[*] --> application
application --> trait : orbital selected
trait --> transition : transition clicked
transition --> trait : zoom out
trait --> application : zoom out
```

## Derived scene data
Lines: 159-191

The selected trait is parsed on demand with parseTraitLevel in a memo, and the selected transition is looked up by index, or undefined when none is selected. The comment says only level four now renders from parsed data, since level three embeds a FlowCanvas that builds its own graph.

steps is the scene or an empty array. A cursor state starts at the last step and is reset by an effect whenever the number of steps changes. sceneView and selectedPlayback are memos, and the playback is computed with transitionPlayback only when a trait, transition and orbital are selected. playTarget names the drilled trait. showSceneBar is true at the trait or transition level when there are steps or a play event can be used. scopedSchema keeps only the selected orbital, which, as the comment says, keeps the node count small and stops cross orbital edges from appearing.

## The levels
Lines: 193-329

The root Box is relatively positioned with the width and height. A breadcrumb header is always visible. It maps the crumbs, drawing a slash between them, a clickable underlined label for all but the last crumb and a bold label for the last. A crumb's text uses a translation key and parameters when it has them. An Escape hint shows below level one.

The three levels are conditional blocks using the and operator. At the application level a FlowCanvas shows the system map, with conditional spreads for the optional props. At the trait level a FlowCanvas runs in the trait-expanded mode on the scoped schema, with the node click handler, the scene, and the trait view with its change callback. At the transition level an AvlTransitionDetail receives the trait, the transition, the computed playback and the step event, inside a scrolling Box, with extra bottom padding when the scene bar shows.

## The scene bar
Lines: 331-370

When showSceneBar is true, a floating bar at the bottom shows controls. At the transition level with a play target and a play event, it shows a pause button when playing and a pause event exists, or a play button otherwise. Each Button uses the action and actionPayload props to emit a typed event with the play target. A stop button shows when there are steps. With steps, a RangeSlider sets the cursor and a text shows the step number out of the total. The last line sets displayName.

## How the crate uses it
Lines: 369-369

The file exports the props type and the component. It uses FlowCanvas, in a sibling file, for two of its three levels. The callers are defined elsewhere.
