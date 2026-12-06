## What this file is for
Lines: 1-24
This file defines TraitStateViewer, a component that shows a state machine of a trait or behavior in one of three variants for different ages: linear for simple step progression, compact for the current state and available actions, and full for all states, transitions and guards. It imports layout parts from the core folder and the StateIndicator atom with its StateStyle type.

```mermaid
flowchart LR
A[TraitStateViewer] --> B[LinearView]
A --> C[CompactView]
A --> D[FullView]
C --> E[StateIndicator]
D --> E
```

## Types and sizes
Lines: 26-70
TraitTransition is a type with from, to, event and an optional guardHint. TraitStateMachineDefinition has a name, a states array, the current state, transitions and a description. TraitSlot uses this type for its tooltip.

TraitStateViewerProps extends A11yProps with trait, variant, size, showTransitions, onStateClick, stateStyles, className, isLoading and error. SIZE_CONFIG maps sizes to node size, font and gap classes. The loading and error props are declared but are not used by the code in this file.

## The linear view
Lines: 72-130
LinearView is a private function component. Its parameter type is Pick of TraitStateViewerProps with three keys, intersected with an object carrying a passthrough of the type DomPassthrough. Pick selects a subset of keys of a type, so the view asks only for what it needs.

It finds the index of the current state, and for each state computes isDone and isCurrent from its index. A fragment with the state name as key wraps an arrow, shown from the second state on and coloured primary for done and current steps, and a pill. The pill sets aria-current to step for the current one, uses success, primary or muted colours, and a marker character: a check mark for done, a filled dot for current and an empty circle for the rest.

## The compact view
Lines: 132-191
CompactView gets translation and the size config, and filters the transitions whose from is the current state. It renders the name and a StateIndicator for the current state, the description, and, when any transitions exist, an available actions list. Each entry shows the event, an arrow, the target state and, if present, a warning sign whose title is the guard hint. A tooltip on a span, using the native title attribute, explains the guard.

A subtle point: the filter callback names its parameter t, which shadows the translate function inside that arrow only. The shadow is harmless here because the callback does not translate.

## The full view
Lines: 193-332
FullView takes showTransitions with a default of true and onStateClick. It draws a header like the compact view, then all states as nodes. A state with outgoing transitions is found with some. The current state is highlighted, a state with outgoing transitions looks normal and a dead end is faded. When a click handler exists, pressableProps makes each node clickable, and without a handler it gets undefined.

When showTransitions is on, it lists every transition as from, event, target and guard text, with the active ones tinted. A third block lists the actions available now. In that block the map callback again names its parameter t, shadowing the translation function, so the translated heading above is evaluated before the shadowing begins and still works.

```mermaid
stateDiagram-v2
[*] --> Compact
Compact --> Linear : variant linear
Compact --> Full : variant full
```

## The dispatcher
Lines: 334-379
TraitStateViewer destructures the props, defaulting to the compact variant, and calls domPassthrough on the rest once. A switch on variant returns the matching view with the props it needs. The function has no default branch because the variant type is a closed union of three literals, so TypeScript knows every case returns. The file ends with a displayName and a default export.

TraitSlot, in the sibling file, uses the compact variant in its tooltip. Callers that supply the machine are defined elsewhere.
