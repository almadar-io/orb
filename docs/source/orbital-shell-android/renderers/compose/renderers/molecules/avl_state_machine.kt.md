## What this file is for
Lines: 1-46

This file renders a trait's state machine on Android as text and buttons rather than a drawn graph: a header, the states as a wrapping row, and each transition as a line from state to event to state. It is an AVL molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments. The OptIn marks use of the experimental FlowRow layout.

AvlStateMachineRenderer reads the trait object and its states and transitions. It reads the active state, the index of the active transition, the visited states, the selected and pending states, the two click event names, annotations, entity fields and a direction. The direction becomes a LayoutDirection value, and CompositionLocalProvider supplies it to the subtree so that right-to-left text lays out correctly. The noteText lambda joins a note's title and body with a dash, skipping empty parts.

## Header and states
Lines: 47-103

If showHeader is not false, a FlowRow shows the trait name, a caption with the linked entity and counts, a monospace line with entity fields, and badges for listened and emitted events. When there are no states a muted panel says so.

Otherwise each state is drawn in a Column tagged with a verification id. A state shows an arrow glyph if initial, then either a button (when a state click event is named) that sends the state id, or a badge. The look is primary when the state is active, selected or pending. A terminal glyph follows terminal states, and a Now badge marks the active one, or a visit number from the visited list when it was visited. This shows how renderers get a trace by reading data from the props rather than keeping history.

## Transitions
Lines: 104-146

Each transition is a Column with a FlowRow: the from state as a badge, an arrow, the event, an arrow, the to state, and a badge for each effect type. The event is a button when a transition click event is named, sending the index, event, from and to, and a badge otherwise. Its variant is primary when it just fired, secondary when it is the next possible one (from the active state), and ghost otherwise. A guard shows a diamond icon and its expression printed by almadarSExpr in monospace. The takeIf filter turns a JSON null into Kotlin null so absent guards are skipped.

```mermaid
stateDiagram-v2
Idle --> Fired : transition click
Fired --> Idle : active state changes
```

The behavior view renderer in behavior_view.kt composes this one, and the pattern registry, defined elsewhere, maps the pattern name to it.
