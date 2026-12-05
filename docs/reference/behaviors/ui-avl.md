<!-- Generated from the Orb site docs (/docs/reference/behaviors/ui-avl) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Visual language (AVL)

12 behaviors · std/behaviors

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
| `LiveMachine` | `codeShare` | `number` | Code share |
| `LiveMachine` | `diagramShare` | `number` | Diagram share |
| `LiveMachine` | `focusShare` | `number` | Hovered share |
| `LiveMachine` | `showHeader` | `boolean` | Show header |
| `LiveMachine` | `subject` | `trait` | Trait |
| `LiveMachine` | `view` | `render-ui` | Diagram view |
| `LiveMachineOrbit` | `expandDepth` | `number` | Expand depth |
| `LiveMachineOrbit` | `view` | `render-ui` | Whole-page view |
| `LiveMachinePageTrace` | `cost` | `boolean` | Measure each traced dispatch |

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
