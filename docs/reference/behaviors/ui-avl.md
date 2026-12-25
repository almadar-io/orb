<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-avl) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Visual language (AVL)

14 behaviors · std/behaviors

<a id="atoms"></a>

## atom

### `std-avl-cosmic-zoom`

a whole app, drillable: the system map (one chip per orbital and the event wires between them, with a Dependencies lens over what each orbital imports), then one orbital's traits as state machines, then one transition as circuits. Step plays the transition on the kernel (`program/step`) and lights the machines and circuits with the run; a scene slider replays earlier steps. LOAD hands it the program to show (resolved) and the program as written (for its imports). Use for code workspaces and editors that let people explore how an app is wired.

```clojure
uses AvlCosmicZoom from "std/behaviors/std-avl-cosmic-zoom"
```

Entity: `CosmicZoomView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `CosmicZoom` | `LOAD`, `SHOW_APPLICATION`, `DEPENDENCIES`, `DEPENDENCIES_FAILED`, `OPEN_TRAITS`, `OPEN_CODE`, `CRUMB`, `SHOW_TRAITS`, `NODE_CLICK`, `ZOOM_OUT`, `CURSOR`, `STOP`, `SHOW_TRANSITION`, `STEP`, `STEPPED`, `STEP_FAILED` | `CODE_REQUESTED`, `SHOW_APPLICATION`, `SHOW_TRAITS`, `SHOW_TRANSITION`, `DEPENDENCIES`, `DEPENDENCIES_FAILED`, `STEPPED`, `STEP_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `CosmicZoom` | `backLabel` | `string` | Back button label |
| `CosmicZoom` | `emptyDescription` | `string` | Empty description |
| `CosmicZoom` | `emptyTitle` | `string` | Empty title |
| `CosmicZoom` | `escHint` | `string` | Zoom-out hint |
| `CosmicZoom` | `preview` | `boolean` | Show each orbital's screen on hover? |
| `CosmicZoom` | `sceneLabel` | `string` | Scene step label |
| `CosmicZoom` | `stepFailedTitle` | `string` | Step failure title |
| `CosmicZoom` | `stopLabel` | `string` | Clear steps label |

### `std-graph-force-layout`

Deterministic seeded force layout for a grouped graph. LAYOUT_FORCE_REQUEST { key, nodes, edges, expanded, pinned, seed } answers LAYOUT_FORCE_READY { key, positions, regions, width, height }. A node's group names another node of the request; an expanded group becomes a region holding its members, a collapsed group is one node and its members are absent from the answer. The atom only translates: nodes become bodies sized from their measured boxes, edges become de-duplicated springs (the lighter end moving further), the nodes of one scope (the top level, or one expanded group) become one charge scope with collision, every top-level node gets a weak well at the origin, every member a well that follows its group's node plus a bounds rect around that node, and pinned nodes become fixed bodies. It asks a sibling std-force-sim for the physics (FORCE_SIM_REQUEST, answered by FORCE_SIM_DONE) and turns the settled bodies back into positions, regions and the extent they span, centring the free top-level nodes on the origin unless something is pinned. Positions are node centres; a region is a top-left rect. Edges that reach a hidden member join its group. With previous (positions from an earlier answer) nodes found there start there, a new node starts near its group node or near the centroid of its linked neighbours (else where a first load would put it), and only a short low-energy settle runs (settleAlpha, settleIterations) with no re-centring, so the map keeps its shape (the mean drift of the nodes that kept their place is taken off every free node); without previous the full run happens. Same request, same answer.

```clojure
uses GraphForceLayout from "std/behaviors/std-graph-force-layout"
```

Entity: `ForceRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphForceLayout` | `LAYOUT_FORCE_REQUEST`, `FORCE_SIM_DONE` | `FORCE_SIM_REQUEST`, `LAYOUT_FORCE_READY` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphForceLayout` | `centerGravity` | `number` |  |
| `GraphForceLayout` | `groupGravity` | `number` |  |
| `GraphForceLayout` | `iterations` | `number` |  |
| `GraphForceLayout` | `linkDistance` | `number` |  |
| `GraphForceLayout` | `linkStrength` | `number` |  |
| `GraphForceLayout` | `memberPad` | `number` |  |
| `GraphForceLayout` | `repulsion` | `number` |  |
| `GraphForceLayout` | `settleAlpha` | `number` |  |
| `GraphForceLayout` | `settleIterations` | `number` |  |
| `GraphForceLayout` | `spacing` | `number` |  |
| `GraphForceLayout` | `velocityDecay` | `number` |  |

### `std-graph-layout`

Generic measured directed graph layout. Stable input ids are preserved, including parallel edges and self loops. Reachability identifies strongly connected groups; declaration order breaks cycles inside a group. Rank relaxation, barycenter ordering, measured placement and exterior orthogonal channels produce renderer-independent coordinates. Measurements use the renderer's units.

```clojure
uses GraphLayout from "std/behaviors/std-graph-layout"
```

Entity: `LayoutRun` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `GraphLayout` | `LAYOUT_MODE`, `LAYOUT_REQUEST`, `LAYOUT_ORDER`, `LAYOUT_PLACE`, `LAYOUT_ROUTE`, `LAYOUT_TRANSFORM` | `LAYOUT_ORDER`, `LAYOUT_PLACE`, `LAYOUT_ROUTE`, `LAYOUT_TRANSFORM`, `LAYOUT_READY`, `LAYOUT_REJECTED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `GraphLayout` | `crossingSweeps` | `number` |  |
| `GraphLayout` | `direction` | `string` |  |
| `GraphLayout` | `directionIn` | `Map<string,LayoutDirection>` |  |
| `GraphLayout` | `edgeGap` | `number` |  |
| `GraphLayout` | `laneSpacing` | `string` | Lane spacing |
| `GraphLayout` | `narrowIn` | `[string]` | Narrow in |
| `GraphLayout` | `nodeGap` | `number` |  |
| `GraphLayout` | `padding` | `number` |  |
| `GraphLayout` | `portGap` | `number` |  |
| `GraphLayout` | `rankGap` | `number` |  |
| `GraphLayout` | `routing` | `string` |  |

### `std-live-machine`

a running machine drawn beside its own source and moved by it: reads a trait with behavior/describe, then shows the trait's state machine (active state, fired transition, visited states) first, its .lolo source after it (the lines of the transition that fired are highlighted), so a narrow view stacks the machine on top. A running demo reports each move as ADVANCE { event, to? } (`to` picks the arm when one event leaves a state more than one way); an event with no transition from the active state is ignored. SUBJECT { behavior, trait } re-describes another trait by name and resets the view; the `subject` knob is the initial trait. On a page with no host the build answers behavior/describe, so guards and effects are the program's own code. LiveMachineOrbit draws the running page whole instead: ORBITAL_SUBJECT { behavior } to LiveMachineTrace reads the asking session's mounted orbital (program/self { mounted: true }), and every trait is drawn as a box nested in the trait that embeds it, starting from its current state. LiveMachineTrace follows the page through the composed std-page-trace, which opens one trace subscription for the traits that step in the browser and one for those on the server (EXEC-DIST-14), leaving out the observer traits (the tracer and the views it feeds) so it never traces its own work. Each move lights its fired transition, and LiveMachineSource describes the trait that moved last for the source column. ORBITAL_CLOSE closes the subscriptions. GUEST_ORBIT { behavior, guest } to LiveMachineOrbit draws a guest session (program/open) the same way: LiveMachineSource reads the guest's mounted orbital on the server (program/self { mounted: true, guest }), and the composer routes the guest's moves to MOVES.

```clojure
uses LiveMachine from "std/behaviors/std-live-machine"
```

Entity: `LiveMachineView` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `LiveMachine` | `DESCRIBED`, `SUBJECT`, `DESCRIBE_FAILED`, `MOVES`, `RETRY`, `ADVANCE` | `DESCRIBED`, `DESCRIBE_FAILED` |
| `LiveMachineOrbit` | `ORBIT`, `ORBIT_FAILED`, `ORBIT_RETRY`, `GUEST_ORBIT`, `GUEST_TREE`, `TREE_FAILED`, `SELECT_TRAIT`, `PICK_TRAIT`, `FOCUS_MOVE`, `MOVES`, `SOURCE`, `SOURCE_FAILED` | `ORBIT_AGAIN`, `SOURCE_WANTED`, `TREE_WANTED` |
| `LiveMachineSource` | `DESCRIBE`, `DESCRIBED`, `DESCRIBE_FAILED`, `READ_TREE`, `GUEST_MOUNTED`, `GUEST_MOUNT_FAILED` | `SOURCE`, `SOURCE_FAILED`, `GUEST_TREE`, `TREE_FAILED`, `GUEST_MOUNTED`, `GUEST_MOUNT_FAILED` |
| `LiveMachineTrace` | `ORBITAL_SUBJECT`, `ORBITAL_CLOSE`, `PAGE_READY`, `PAGE_MOVED`, `PAGE_FAILED` | `ORBIT`, `ORBIT_MOVES`, `ORBIT_FAILED`, `TRACE_OPEN`, `TRACE_CLOSE` |
| `LiveMachinePageTrace` | `PAGE_TRACE_OPEN`, `PAGE_TRACE_CLOSE`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED`, `PAGE_TRACE_ITEM`, `PAGE_TRACE_STREAM_FAILED` | `PAGE_TRACE_READY`, `PAGE_TRACED`, `PAGE_TRACE_FAILED`, `PAGE_MOUNTED`, `PAGE_MOUNT_FAILED` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `LiveMachine` | `annotations` | `DiagramNotes` | Notes |
| `LiveMachine` | `codeLanguage` | `string` | Code language |
| `LiveMachine` | `codeShare` | `number` | Code share |
| `LiveMachine` | `codeText` | `string` | Code text |
| `LiveMachine` | `codeTexts` | `[string]` | Code per transition |
| `LiveMachine` | `diagramShare` | `number` | Diagram share |
| `LiveMachine` | `focusCode` | `boolean` | Focus code |
| `LiveMachine` | `focusShare` | `number` | Hovered share |
| `LiveMachine` | `plainCode` | `boolean` | Plain code box |
| `LiveMachine` | `showHeader` | `boolean` | Show header |
| `LiveMachine` | `shown` | `[string]` | Shown events |
| `LiveMachine` | `subject` | `trait` | Trait |
| `LiveMachine` | `view` | `render-ui` | Diagram view |
| `LiveMachineOrbit` | `expandDepth` | `number` | Expand depth |
| `LiveMachineOrbit` | `view` | `render-ui` | Whole-page view |
| `LiveMachinePageTrace` | `cost` | `boolean` | Measure each traced dispatch |
| `LiveMachinePageTrace` | `steps` | `boolean` | Record each traced dispatch as replay steps |

### `std-map-interaction`

The whole behaviour of an interactive node map, with no drawing: selection, focus, hover, dragging with drop-onto detection, threads pulled from a node's handle, lasso, a radial menu, a peek card, expanded groups, viewport pan, zoom and fit, pinned positions and keyboard navigation. It knows no domain: nodes, edges and badges come from MAP_DATA and pass through untouched, the radial menu's items come from the menuItems knob, and every outcome leaves as a generic intent (MAP_SELECTION, MAP_MERGE_ASKED, MAP_LINK_ASKED, MAP_UNLINK_ASKED, MAP_OPEN, MAP_EXPANDED, MAP_ACTION, MAP_PINNED) for the app to map to real actions. It asks a layout atom for positions with MAP_LAYOUT_ASK (the fields of LAYOUT_FORCE_REQUEST) and takes the answer as MAP_POSITIONS (the fields of LAYOUT_FORCE_READY); it asks again when the data changes, a group opens or closes and a node is pinned. A view sends MAP_POINTER, MAP_KEY, MAP_ZOOM, MAP_PAN and MAP_RESIZE in world units (a pointer's x and y are the world point under it by the last announced viewport, whose x and y are the world point at the screen's top left) and draws the one MAP_SCENE the model announces after every change. MAP_CHANGES cues ride with the next scene once as motions and are then cleared. Dropping a node on a node of the same kind and the same group level asks to merge (mergeSameKindOnly), a drop anywhere else just moves and pins the node. Releasing a thread on a concept asks to link it, releasing elsewhere cancels. Delete and Backspace never delete: they open the radial menu with the archive action active.

```clojure
uses MapInteraction from "std/behaviors/std-map-interaction"
```

Entity: `MapState` (runtime)

**Traits**

| Trait | events | emits |
|---|---|---|
| `MapInteraction` | `MAP_DATA`, `MAP_CHANGES`, `MAP_POSITIONS`, `MAP_MENU_ITEMS`, `MAP_RESIZE`, `MAP_RELAYOUT`, `MAP_SWEEP`, `MAP_DIRTY`, `MAP_PAINT`, `MAP_POINTER`, `MAP_TOGGLE`, `MAP_ZOOM`, `MAP_PAN`, `MAP_KEY`, `MAP_FIT` | `MAP_SCENE`, `MAP_LAYOUT_ASK`, `MAP_SELECTION`, `MAP_MERGE_ASKED`, `MAP_LINK_ASKED`, `MAP_UNLINK_ASKED`, `MAP_OPEN`, `MAP_EXPANDED`, `MAP_ACTION`, `MAP_PINNED`, `MAP_SWEEP`, `MAP_DIRTY`, `MAP_PAINT`, `MAP_RELAYOUT`, `MAP_TOGGLE`, `MAP_FIT` |

**Config knobs**

| Trait | Knob | Type | Label |
|---|---|---|---|
| `MapInteraction` | `archiveAction` | `string` | Archive action |
| `MapInteraction` | `cueMs` | `number` | Cue time |
| `MapInteraction` | `dragSlop` | `number` | Drag slop |
| `MapInteraction` | `edgeBend` | `number` | Edge bend |
| `MapInteraction` | `edgeSamples` | `number` | Edge samples |
| `MapInteraction` | `fitPadding` | `number` | Fit padding |
| `MapInteraction` | `fitZoomMax` | `number` | Fit zoom maximum |
| `MapInteraction` | `glideMin` | `number` | Glide minimum |
| `MapInteraction` | `glideMs` | `number` | Glide time |
| `MapInteraction` | `groupRadius` | `number` | Group radius |
| `MapInteraction` | `hitSlop` | `number` | Hit slop |
| `MapInteraction` | `leaveMs` | `number` | Leave time |
| `MapInteraction` | `linkByDrag` | `boolean` | Link by drag |
| `MapInteraction` | `menuItems` | `[MapMenuItem]` | Menu items |
| `MapInteraction` | `mergeSameKindOnly` | `boolean` | Merge same kind only |
| `MapInteraction` | `nodeRadius` | `number` | Node radius |
| `MapInteraction` | `radiusPerWeight` | `number` | Radius per weight |
| `MapInteraction` | `seed` | `number` | Layout seed |
| `MapInteraction` | `zoomMax` | `number` | Zoom maximum |
| `MapInteraction` | `zoomMin` | `number` | Zoom minimum |
| `MapInteraction` | `zoomStep` | `number` | Zoom step |

<a id="factories"></a>

## Pattern factories

One `ui-*` behavior per UI pattern, generated 1:1 from the pattern registry: its config knobs are the pattern's props.

| Name | Description |
|---|---|
| `ui-avl-glyph` | AvlGlyph |
| `ui-avl-state-machine` | AvlStateMachine |
| `ui-avl-transition-detail` | One transition explained: from-state, event and to-state, the guard that must hold, and each effect it runs in order, drawn as circuit boards. |
| `ui-avl-transition-explainer` | One transition explained step by step: from-state, event and to-state, the guard that must hold, and each effect it runs in order. |
| `ui-behavior-view` | BehaviorView |
| `ui-flow-canvas` | FlowCanvas |
| `ui-layers-panel` | LayersPanel |
| `ui-module-card` | ModuleCard |
| `ui-orb-inspector` | OrbInspector |

---

← [Learning](../../reference/behaviors/ui-learning.md) · [Agents](../../reference/behaviors/agent.md) → · [Read this page on the site](https://orb.almadar.io/docs/reference/behaviors/ui-avl)
