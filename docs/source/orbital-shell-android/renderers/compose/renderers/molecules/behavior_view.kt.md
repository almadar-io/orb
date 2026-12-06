## What this file is for
Lines: 1-23

This file renders a behavior view on Android: the state machines of every trait in a behavior, stacked in panels. It is a molecule renderer in the Compose shell and takes props as JSON, a Modifier and an onEvent callback. It adds no drawing of its own and delegates to the state machine renderer.

## Finding the trait details
Lines: 14-28

BehaviorViewRenderer reads a data object from the props, then reads its traits array. For each trait that is a JSON object with a name, it looks up the matching entry in a traitDetails object keyed by name. The chain of safe calls, let and mapNotNull drops any trait that has no name or no details, and the elvis operator gives an empty list if data is missing. When the resulting list is empty, an EmptyStateRenderer is drawn with a workflow icon and the title No trait data. Building one renderer's props as a JSON object and calling another renderer is how these molecules compose.

## Drawing the panels
Lines: 29-43

Otherwise a Column fills the width, carries an accessibility label and spaces its children by a token. For each trait detail it draws an AlmadarPanel holding a Box with padding and an AvlStateMachineRenderer whose props contain the trait and the source trait, so events from the state machine keep their origin. The event callback is passed straight through.

```mermaid
flowchart LR
A[data traits] --> B[traitDetails lookup]
B --> C[AlmadarPanel]
C --> D[AvlStateMachineRenderer]
```

AvlStateMachineRenderer is defined in avl_state_machine.kt. The pattern registry, defined elsewhere, maps the pattern name to this function.
