## What this file is for
Lines: 1-19
This file defines FlowCanvasRenderer, an organism-tier Compose renderer that lists the orbitals of a program as a simple outline. It has the usual props, Modifier and onEvent signature and is annotated Composable. It does not draw a graph; it lists each orbital's name, entity, and counts.

## Reading the program
Lines: 20-23
The orbitals come from props.jsonObject schema, then its orbitals array, keeping only objects with mapNotNull. The chain uses safe calls, which stop at the first null, and an elvis operator turns the whole chain into an empty list when the schema is missing. Two event names are read, openBehaviorEvent and openTraitsEvent. The outer Column is padded and spaced from the theme tokens.

```mermaid
flowchart LR
A[props schema] --> B[orbitals array]
B --> C[one row per orbital]
```

## One entry per orbital
Lines: 24-34
If the list is empty a muted No program caption shows. For each orbital the name is either plain semibold text, when no open event is declared, or a ghost AlmadarButton that sends openBehaviorEvent with the name in the payload. The entity name is a caption, and a badge reads the number of traits and pages using Kotlin string templates. When openTraitsEvent is declared an Open traits button sends it with the orbital name.

The program shape matches the Orbital unit of entity, traits and pages that the runtime defines elsewhere.

```mermaid
sequenceDiagram
User->>Name button: tap
Name button->>onEvent: openBehaviorEvent with name
```

The shell resolves this renderer by pattern name. AlmadarButton, AlmadarBadge and almadarJson are defined elsewhere in the package.
