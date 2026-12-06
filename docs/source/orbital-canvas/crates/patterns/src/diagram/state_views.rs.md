## What this file is for
Lines: 1-122
This file holds the three entry points that draw the AVL state machine as a canvas scene: state_machine_view for a trait's level data or a mounted orbital, jazari for a raw schema drawn with gear nodes, and state_graph for a player-built machine. It lives in the diagram module of the patterns crate and leans on sibling modules for the heavy work: draw supplies Pen, Ink and frame, and state_machine supplies prepare, prepare_orbital, Diagram, TraitData and the option structs.

Every entry point has the same shape. It takes a serde_json Value of props and an optional viewport pair, and returns a Result holding a MappedScene or a CanvasSceneError. Taking untyped JSON props is the boundary of the pattern system: the file reads each prop defensively instead of deserializing into a struct.

Three small private helpers handle the non-diagram cases. message_scene paints one centered line of text in a fixed 320 by 96 box, error_text turns an error prop into a string by matching on the Value enum (null, string, object with a message, anything else), and status_scene returns a loading or error message scene when the props ask for one. Matching on the Value enum is how Rust walks dynamic JSON: each variant is handled explicitly and the compiler checks the match is exhaustive.

state_machine_view first checks for a status scene, then tries a mounted orbital through Mounted::from_value, and only then falls back to the single trait path via TraitData::from_level. The let-else form on the trait path returns early with a message scene when there is nothing to draw. The question mark on Option in from_value chains is used throughout to bail out on the first missing field.

```mermaid
flowchart LR
A[state_machine_view] --> B[status_scene]
A --> C[prepare_orbital]
A --> D[prepare]
C --> E[Pen]
D --> E
```

## Jazari and its helpers
Lines: 123-201
first_entity digs the first orbital's entity out of a schema and returns its name and field names. It uses Option and the question mark operator for the chain of lookups, and filter_map to skip fields with a missing or empty name.

extract_trait carries an explicit lifetime a because it returns a reference into the props or the schema. The lifetime says the returned reference cannot outlive either input. It prefers a trait object given directly in the props, and otherwise walks the orbitals looking for the trait at the given index. It accepts only a trait that has a name and no ref key, so a reference to another trait is not drawn.

jazari reads traitIndex, builds TraitData with from_trait, and drops any machine with no states. It then forces NodeShape::Gear and turns the header on, which is the only difference from the plain view. If the caller did not supply entityFields, the fields taken from the schema fill in. The final paint goes through the shared paint_diagram helper from the first part of the file.

```mermaid
flowchart LR
A[jazari] --> B[first_entity]
A --> C[extract_trait]
C --> D[TraitData from_trait]
A --> E[paint_diagram]
```

## The state graph pattern
Lines: 203-297
graph_trait builds a TraitData from plain props: a list of state names, an initialState, and a list of transition objects with from, to, event and an optional guardHint. Each state becomes a StateInfo whose is_initial flag is set by comparing against the initial name. Each transition gets its position as its index through enumerate. The guard hint is wrapped in an SExpression string and formatted, so it prints like a .lolo guard. The struct update syntax with the default fills the remaining TraitData fields.

state_graph draws its own rounded border with a rounded rectangle, then sets options on a mutable Opts value: no header, the active state from currentState, the pending source from addingFrom, and the click event from nodeClickEvent. Empty strings are filtered out so they count as absent.

The diagram is then scaled to fit the box. The scale is the smaller of the width ratio and the height ratio, capped by the MAX_SCALE constant, and it is applied by building a new Xf transform from the outer one. This is plain value composition: Xf is a small copyable struct, so the code builds a new one instead of mutating through a reference.

```mermaid
flowchart LR
A[state_graph] --> B[graph_trait]
A --> C[Opts]
B --> D[prepare]
C --> D
D --> E[paint with Xf]
```

## Tests for the single machine views
Lines: 299-549
The test module is gated by cfg(test), so it is compiled only for tests. Fixtures are embedded with include_str and parsed through from_json_str. Two small helpers, machine and jazari_props, give the tests a real SimilarityRun trait in each of its two input shapes, and texts collects every Text draw command of a scene.

The tests check behavior through the output packet instead of pixels. One checks that every state name, event and guard text appears. Another shows a transition with several sources is painted once per source. The tap test inspects the hit regions: state taps emit STATE_CLICK with a stateId payload, transitions emit TRANSITION_CLICK, and removing the authored event removes the regions. A callback prop adds a second emit that wraps its payload under an argument name.

The animation tests check that a fired wire gets an 800 millisecond dash march and an active ring gets a 1600 millisecond pulse, and that reduced motion resolves the march away. Further tests confirm that a quiet machine or a theme with motion disabled declares no animations, and that the fired transition and active state change the paint by counting heavy strokes. Each test pairs a positive case with a control that removes the input.

```mermaid
sequenceDiagram
participant T as Test
participant V as state_machine_view
participant S as MappedScene
T->>V: props with fixture
V->>S: scene
T->>S: texts and hits
```

## Tests for jazari, status and the graph
Lines: 551-685
The jazari tests check that gear nodes are drawn as a 49 segment path (12 teeth times 4 points plus the close) where the plain view draws pills, and that the entity name and field list appear. An unresolvable trait index, or no trait, gives the message scene. A control with index 0 shows the index is what matters.

The status test sets isLoading and error and expects the message scene text. Error objects show their message.

The state graph test marks the initial, current and pending states, checks that the guard hint prints as a quoted string, and checks that the pending source has a dashed, emphasised border. A second test shows a narrow box scales the diagram down to fit where a web page would scroll, while a roomy box stays larger. The last test in this part sets direction to rtl and checks the initial state moves to the right.

## Tests for mounted orbitals
Lines: 687-1021
The remaining helpers build a mounted trait as JSON with a patch merged over defaults, build orbital props with a wires list, and provide a nested set of Parent, Child and Other traits. Small functions test geometry: contains checks a rectangle sits inside another, count counts equal strings, and heavy_strokes counts paths with a stroke width of at least two.

The tests show how an orbital is laid out: an embedded trait sits inside its embedder's box, a sibling root sits beside it, and one dotted embed tie links the embedding state to the child. An expandDepth of zero collapses every box but keeps the nesting, and the compact box shows only the trait name. Active states raise stroke weight and a collapsed box carries a state badge. A running instance marks its state when no active state is given.

A fired transition or a route is numbered with step numbers. Traits that never render sit in a background lane below the page, with the label Runs in the background. Listen wires draw as labelled arrows only for the selected trait or the route, and two listens between the same pair merge into one wire. The last test shows an empty or null orbital paints exactly the single trait view, compared by serializing the packet, while a real orbital wins over the trait prop.

```mermaid
flowchart LR
A[Parent] -->|holds| B[Child]
A --> C[Other]
D[Store] -->|lane| E[Background lane]
```

## How the crate uses this file
Lines: 1021-1021
The three public functions, state_machine_view, jazari and state_graph, are the pattern entry points the patterns crate exposes; the code that registers them by name lives elsewhere and is not in this file. Each returns a MappedScene with draw commands, animations and hit regions, so any host that can paint a packet and route taps can show the diagram. The layout, the types and the drawing primitives are defined in the sibling modules state_machine, layered and draw, which this file only calls.
