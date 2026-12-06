## What this file is for
Lines: 1-32

This file renders a longer explanation of a state machine transition on Android: the from and to states, the event, the guard, and each effect with its note. It is an AVL molecule renderer in the Compose shell. OptIn marks use of the experimental FlowRow layout.

AvlTransitionExplainerRenderer reads the transition, the annotations object, the event, the guard (null when it is a JSON null), the effects and two annotation sets: one note for the event and one table of effect notes. The noteText lambda has type JsonObject nullable to String and joins a note's title and body with a dash, skipping empty parts.

## Building accordion items
Lines: 33-45

The effects become accordion items, as JSON built in code. For each effect, an item has an id of effect and the index, a header that is a badge node with the effect type, and content that is a list of typography nodes: the effect written as an s-expression, and the note in muted text when there is one. The expression is made by putting the type before its arguments in one array and calling almadarSExpr. Building the props as JSON means the accordion renderer needs no special entry point; it receives what it would receive from the kernel.

## The panel
Lines: 46-78

The body is an AlmadarPanel with a Column. It shows the orbital and trait names, then a FlowRow with from badge, event name, arrow and to badge, then the event note if present. A guard block shows a heading, a fixed sentence saying the transition fires only while the guard holds, and the expression in a monospace box with a muted background.

An effects block shows a heading with a count, a sentence saying effects run in order, and an AccordionRenderer from accordion.kt. It is called directly as a function with a props object that sets multiple to true and opens every item with defaultOpenItems, and with AlmadarNoEvent as its callback, a value defined elsewhere that ignores events.

```mermaid
flowchart LR
A[effects] --> B[accordion items JSON]
B --> C[AccordionRenderer]
D[guard] --> E[monospace box]
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
