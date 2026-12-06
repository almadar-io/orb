## What this file is for
Lines: 1-11
This file draws a simple flow canvas organism for the iOS shell's SwiftUI renderers. On iOS it does not draw a node graph; it lists the orbitals of a program as text and buttons. The tier comment says organisms are List, Form or ScrollView fragments.

The file has only one item, FlowCanvasRenderer, a free function marked ViewBuilder that returns AnyView. Its parameters are props, an optional modifier view and an escaping onEvent closure. The escaping keyword tells Swift the closure may be called after the function returns, which is true because buttons keep it.

## Reading the program and drawing it
Lines: 12-29
The function reads the orbitals array from the schema prop with optional chaining, where each question mark stops the chain if a link is missing, and the nil-coalescing operator supplies an empty list. It also reads two event names, openBehaviorEvent and openTraitsEvent.

It returns a VStack in AnyView. With no orbitals it shows the caption No program. ForEach goes over the indices and, for each orbital, shows the name as semibold text, or as a ghost button that sends openBehaviorEvent with the name in its payload when that event is declared. Below it come the entity name, a badge with the trait and page counts built by string interpolation, and, when openTraitsEvent is set, an Open traits button carrying the orbital name. All helpers, such as AtomKit.typo and ButtonRenderer, are defined elsewhere.

```mermaid
flowchart LR
A[schema orbitals] --> B[Name or button]
A --> C[Entity name]
A --> D[Counts badge]
A --> E[Open traits]
```

## How the rest of the crate uses it
Lines: 29-29
Other renderers in the organisms folder wrap a View struct and return it through AnyView, but this one builds its VStack directly. Its signature matches the others, so a registry defined elsewhere can call it by pattern name like any other renderer.
