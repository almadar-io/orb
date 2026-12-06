## What this file is for
Lines: 1-33
This file renders the avl-state-machine pattern, a view of one trait's states and transitions. The header says it is generated from a template, so edits belong to that template. It sits in the core molecules folder of the Dioxus renderer crate. AvlStateMachineRenderer is a unit struct with a NAME constant, and the render method starts by merging the base class with the caller classes.

## Printing expressions
Lines: 34-55
An inner function named sexpr turns a Value into text in an s-expression style. It is a match over every Value variant: null, bool, number, int, bytes, string, array, object, lambda, sealed and blob. A number with no fraction prints as an integer. An array prints as parentheses around the recursive results joined with spaces, using iter, map with the function itself, collect into a Vec and join. A match over an enum must cover every variant, so adding a variant to Value would force this function to be updated.

## Reading the trait
Lines: 56-104
The trait object is read from the props, falling back to Null. From it the code reads the name, linked entity, states, transitions, listened and emitted events. The props supply the active, selected, pending and visited states, the fired transition index, header and shape flags, direction, and two optional event names for clicks.

Each state becomes a row in a tuple: name, class string, an initial marker, an optional visit number, an active flag and a clickable flag. The class changes with state: emphasis for active, selected or pending, a dashed border for pending, a ring for terminal states, and muted text for states that were not visited when some state is active. The visit order comes from position on the visited list, filtered to skip the active state.

```mermaid
flowchart LR
A[trait prop] --> B[states]
A --> C[transitions]
D[active and visited] --> E[state rows]
B --> E
C --> F[transition rows]
```

## Flattening transitions
Lines: 105-142
A transition can come from one state or many. The code uses flat_map: for each transition it builds the guard text, the effect names and a list of source states with a match on the from field, either a string or an array. It then maps each source to a tuple of index, from, event, to, guard, effects and a hot flag. flat_map joins the inner iterators into one, and the move closure takes ownership of the cloned values. One transition with three sources therefore yields three rows.

## Markup
Lines: 143-187
The header shows the trait name, a summary line, the entity fields and rails of listened and emitted events. If there are no states, an empty message shows. Otherwise states are drawn as pills with a role of button when clickable, an aria-current attribute, a numbered badge for visit order and a now badge for the active state. Clicking sends the stateClickEvent with a stateId.

## Transition list
Lines: 188-233
Each transition row shows from, an arrow, a guard marker, the event, effect names and the target. The hot row is highlighted. Clicking sends the transitionClickEvent with the index, event, from and to values built into a ValueMap. The registry, defined elsewhere, picks this renderer for avl-state-machine, and the behavior-view file builds specs that use it.

```mermaid
sequenceDiagram
participant U as User
participant R as Row
participant K as EventSink
U->>R: click transition
R->>K: event with index from to
```
