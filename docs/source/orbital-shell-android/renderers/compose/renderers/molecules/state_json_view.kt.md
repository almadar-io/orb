## What this file is for
Lines: 1-24
This file defines StateJsonViewRenderer, a molecule-tier Compose renderer that shows a state machine as a collapsible JSON listing. It takes the usual three parameters: props as a JsonElement, a Modifier, and an onEvent callback. The imports add background, border, horizontal scroll and clip modifiers on top of the standard Compose and kotlinx serialization sets.

It is a read-only viewer for a trait's name, initial state, states and transitions, useful in debugging and teaching screens.

## Building the JSON text
Lines: 25-36
The function begins with remember and mutableStateOf, Compose's way to keep local state across recompositions. The by delegate lets the code read and write expanded like a plain variable. Its start value comes from the defaultExpanded prop.

Three local functions follow. quoted wraps text in a JsonPrimitive and prints it, which gives correct JSON escaping. block formats a named array, printing an empty array on one line and otherwise one row per line. The state rows are the strings in the states array, and the transition rows are small objects with from, to and event fields. The final json string concatenates name, initialState, states and transitions by hand. Local functions in Kotlin are closures that capture nothing here, so they are plain helpers scoped to the composable.

```mermaid
flowchart LR
A[props] --> B[stateRows]
A --> C[transitionRows]
B --> D[json text]
C --> D
```

## Layout and toggle
Lines: 37-59
The outer Column is full width, clipped to a container shape and given a border from almadarBorder, then labelled for accessibility with the aria-label prop. A header Row holds a caption label, defaulting to View Code, a spacer with weight one that pushes the button to the right, and AlmadarLocalButton that flips expanded between Show JSON and Hide JSON. The button is local, meaning it changes view state without sending an event to the runtime.

When expanded is true, a Box with a horizontal scroll state shows the JSON in monospace text. Because expanded is state, flipping it triggers recomposition and the body appears or disappears.

```mermaid
stateDiagram-v2
Collapsed --> Expanded : Show JSON
Expanded --> Collapsed : Hide JSON
```

## How the crate uses it
Lines: 59-59
The shell maps the pattern name to this function. It never calls onEvent, so it only renders; its helpers such as almadarShape, AlmadarMonoText and AlmadarLocalButton are defined elsewhere in the package.
