## What this file is for
Lines: 1-11
This file draws the orb inspector organism for the iOS shell's SwiftUI renderers: a small panel that shows which orbital, trait, state and event are selected in a program. The tier comment says organisms are List, Form or ScrollView fragments.

The only item is OrbInspectorRenderer, a free function marked ViewBuilder that returns AnyView, a type-erased view. Its parameters are props, an optional modifier view that this function does not use, and onEvent, a closure marked escaping because the close button keeps it after the function returns.

## Reading the selection
Lines: 12-14
Three constants are read from props. node is the node dictionary, defaulting to an empty dictionary with the nil-coalescing operator. program is the schema name read by optional chaining, defaulting to an empty string. closeEvent is the name from the onClose prop. Optional chaining with question marks stops at the first missing link, so a program with no schema simply shows no name.

## Drawing the panel
Lines: 15-26
The function returns a VStack. The top row is an HStack with the orbital name in semibold text, defaulting to Nothing selected, a flexible Spacer and, when a close event is declared, a ghost Close button that sends that event. A muted caption shows the program name.

The last part is a ForEach over an array of tuples, each pairing a display label with a node key: Trait with traitName, State with stateName and Event with transitionEvent. The id key path of backslash dot one picks the second element of the tuple as the identity. Each row is drawn only when the node has a non-empty string for that key, using string interpolation to join the label and value. The helpers AtomKit.typo and ButtonRenderer are defined elsewhere.

```mermaid
flowchart LR
A[node] --> B[Orbital name]
A --> C[Trait]
A --> D[State]
A --> E[Event]
```

## How the rest of the crate uses it
Lines: 26-26
Like the other function-only renderers in this folder, it shares the standard renderer signature, so a registry defined elsewhere can call it by pattern name. The host that owns the selection supplies the node prop and handles the close event.
