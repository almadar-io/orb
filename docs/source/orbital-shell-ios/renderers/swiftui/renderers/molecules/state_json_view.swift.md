## What this file is for
Lines: 1-16
This file renders the state JSON view molecule in the iOS shell's SwiftUI renderers. It shows a collapsible panel that prints a state machine (a name, an initial state, a list of states and a list of transitions) as formatted JSON text. The tier comment marks it as a molecule styled only by theme tokens.

StateJsonViewMoleculeView is a View struct with props, onEvent and a theme read from the environment. It also holds a State property wrapper named expanded. State is SwiftUI's local mutable storage: changing it re-renders the view. Because the initial value depends on props, the struct has its own init that assigns the stored fields and sets the wrapper's backing storage with an underscore name, seeding it from the defaultExpanded prop.

## Building the JSON text by hand
Lines: 18-32
The view does not use a JSON library for the whole document. The helper quoted encodes one string with JSONEncoder, using try with a question mark to turn a thrown error into nil, flatMap to convert the data to a String, and a nil-coalescing fallback of two quote characters. That is the standard Swift way to handle a failing call without a do block.

The helper block makes the text of one array: an empty list prints as an empty bracket pair, otherwise rows are joined with commas and newlines. The computed property json maps the states into quoted lines and the transitions into small objects with from, to and event, then assembles the full document by string concatenation. Properties such as dictValue, arrayValue and string come from the AnyCodable type defined elsewhere.

```mermaid
flowchart LR
A[props] --> B[quoted]
B --> C[block]
C --> D[json]
```

## The body and the toggle
Lines: 34-62
body creates a shape through AtomKit.shape for the container corner style, then a VStack with a header row and, only when expanded is true, a horizontal ScrollView with the JSON in AtomMonoText. A header holds a caption label and a ghost ButtonRenderer whose label flips between Show JSON and Hide JSON. The button's onEvent closure ignores the event and toggles the expanded flag, so the click never reaches the runtime. The props mark it as local for that reason.

Modifiers clip the stack to the shape, add a border overlay and mark the group as an accessibility container.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : toggle
Expanded --> Collapsed : toggle
```

## How the rest of the crate uses it
Lines: 64-71
StateJsonViewRenderer is a ViewBuilder function that returns AnyView, the type-erased wrapper. All renderer functions share the same signature of props, an optional modifier and the onEvent closure, so a registry defined elsewhere can look one up by pattern name.
