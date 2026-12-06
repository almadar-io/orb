## What this file is for
Lines: 1-36
This file draws a trait's state machine as lists on iOS: the states, then the transitions between them. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. AvlStateMachineMoleculeView is a struct that conforms to View, with the props as an AnyCodable value, defined elsewhere, an onEvent closure and the theme from the environment.

Three computed properties read the trait dictionary, its states array and its transitions array, each with optional chaining and a safe fallback. The body shows a header unless showHeader is false. When there are no states it shows a dashed placeholder. Otherwise it shows a States heading with a row per state and a Transitions heading with a row per transition. The layout direction is set from the direction prop, so right-to-left text works.

```mermaid
flowchart LR
A[trait] --> B[header]
A --> C[state rows]
A --> D[transition rows]
```

## Header and state rows
Lines: 38-85
The header builds a title with the trait name, a caption with the linked entity and the counts, an optional monospaced line with the entity fields, and badges for listened and emitted events through ForEach. AtomKit, AtomMonoText and the badge helpers are defined elsewhere. The note method digs through nested dictionaries for an annotation by group and key and returns an optional.

stateRow reads the state name and compares it with the active, selected and pending states from the props. It finds the visit order with firstIndex and Optional map. The row shows an icon for the initial state, the name, a terminal badge, a visit number and a now badge for the active state. The border gets thicker for emphasised states and dashed for a pending source. A tap sends the state click event with the state id when an event is configured, and the accessibility trait is a button only then. verificationContainer attaches a test id built by VerificationIds.row.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Selected : tap state
Idle --> Active : kernel state
Active --> Idle : kernel moves on
```

## Transition rows and entry point
Lines: 87-139
transitionRow shows from, an arrow icon and to, and the event name. It marks a transition as fired when the activeTransition index equals its own, and as next when the transition starts from the active state and has not fired. Next draws a dashed border and fired a primary border and tint. When the transition has a guard that is not null, it shows the guard as an s-expression through AtomKit.sexpr, and effect types appear as badges. A tap sends the transition click event with index, event, from and to.

isNull uses pattern matching with if case to test whether an AnyCodable is the null case, because the enum is not Equatable here. AvlStateMachineRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder. A registry elsewhere calls it by pattern name, and AvlTransitionDetail and AvlTransitionExplainer in the same folder show details of what this list selects.
