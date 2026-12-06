## What this file is for
Lines: 1-18

StateMachineView draws a trait's state machine and gives it loading, error and empty states. The drawing itself is not here: it is done by AvlStateMachine and AvlOrbitalMachine, imported from the avl molecules folder. This file chooses which one to show.

The imports include the state molecules, the translation hook, and traitLevelFromDescription from the schema parser in lib, which turns a described trait into drawable data. Types such as EventEmit, MountedOrbital and TraitDescription come from the core package.

## Props
Lines: 19-58

StateMachineViewProps extends AvlStateMachineProps with the trait key removed through Omit, and then adds its own trait of the type TraitLevelData. This is how a props type can reuse most of another and replace one field.

The new props fall in two groups. A single trait can be given as trait or as a description. A whole mounted orbital can be given as orbital, along with activeStates (the current state per trait), firedTransition, route (the last dispatch's transitions in order), expandDepth, selectedTrait, selectEvent, pickEvent, focusTarget and maxHeight. The doc comments carry example JSON and defaults that tools read. The two events are typed with EventEmit so the payload is a trait name. isLoading and error complete the usual organism contract.

```mermaid
flowchart LR
A[trait prop] --> D[StateMachineView]
B[description prop] --> D
C[orbital prop] --> D
D --> E[AvlStateMachine]
D --> F[AvlOrbitalMachine]
```

## Choosing what to draw
Lines: 60-84

The component computes drawn as the trait if given, otherwise the result of traitLevelFromDescription when a description exists, otherwise null. The nullish coalescing operator picks the first value that is not null or undefined.

A chain of early returns follows. Loading returns a LoadingState with a translated message. An error returns an ErrorState, using instanceof to take the message from an Error or String otherwise. A non-null orbital with at least one trait returns AvlOrbitalMachine with all the orbital-mode props. If nothing can be drawn it returns an empty box with a test id. Otherwise it returns AvlStateMachine with the rest props spread in.

The two export lines at the end re-export the same component under the old names DomStateMachineVisualizer and OrbitalStateMachineView, marked as compat aliases.

How the crate uses it: debug and builder views render this component to show a trait's machine, and the aliases keep older call sites working.
