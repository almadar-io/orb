## What this file is for
Lines: 1-21
This file draws the details of one state machine transition on a phone. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It has no view struct: AvlTransitionDetailRenderer is a single free function marked ViewBuilder, with the props as an AnyCodable value, an optional modifier and an escaping onEvent closure, and it returns AnyView.

The comment on lines 12 and 13 says what it covers: the header of from, event and to, the guard and each effect as text, and with a step event a Step button that asks the host to play the transition. It also says circuit boards and the payload editor exist only on the web. The function reads the transition dictionary, the orbital, trait and step event names, the from and event strings, the effects array and the guard from the props. Optional chaining with nil-coalescing supplies safe defaults.

```mermaid
flowchart LR
A[props] --> B[header]
A --> C[Step button]
A --> D[guard]
A --> E[effects]
```

## The body
Lines: 22-45
The returned VStack starts with a row of a from badge, the event name, an arrow and a to badge, all drawn by AtomKit helpers defined elsewhere. When a step event exists, a primary ButtonRenderer is built from child props with the action set to the step event and an action payload dictionary holding orbital, trait, from, event and an empty payload. The host receives that as the request to play this transition.

The guard section uses if let with a Swift 5.7 shorthand that reuses the name, and a comparison with null, which works because the AnyCodable type supports equality here. The guard is shown as an s-expression through AtomKit.sexpr. A heading shows the number of effects and a ForEach draws each effect as a badge with its type next to its arguments as an s-expression. The renderer is looked up by pattern name through a registry elsewhere in the shell and has the same signature as every renderer in this folder.

```mermaid
sequenceDiagram
participant U as User
participant B as Step button
participant H as Host
U->>B: tap
B->>H: stepEvent with orbital trait from event
```
