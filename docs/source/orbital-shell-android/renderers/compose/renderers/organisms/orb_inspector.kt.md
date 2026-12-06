## What this file is for
Lines: 1-19
This file defines OrbInspectorRenderer, an organism-tier Compose renderer that shows details of one selected node of a program: its orbital, trait, state and event. It has the usual props, Modifier and onEvent signature and is annotated Composable.

## Reading the node
Lines: 20-27
The node object, the program name from schema, and the close event name from onClose are read. The header Row shows the orbitalName in semibold text, or Nothing selected when it is missing or empty. The expression turns an empty string into null with ifEmpty and then uses the elvis operator for the default. A ghost Close button appears only when a close event is declared, and sends it through onEvent.

```mermaid
flowchart LR
A[node] --> B[orbitalName]
A --> C[traitName]
A --> D[stateName]
A --> E[transitionEvent]
```

## Detail lines
Lines: 28-34
The program name shows as a muted caption. Then listOf of three pairs, built with the to infix function, drives a forEach with destructuring: each pair gives a display label and a node key. The value is read from the node, and a caption line like Trait: name is drawn only if it is not empty, using a string template. Destructuring in a lambda parameter is how Kotlin unpacks a pair.

```mermaid
sequenceDiagram
User->>Close button: tap
Close button->>onEvent: onClose event
```

The shell resolves this renderer by pattern name. AlmadarText, AlmadarButton and the node selection that feeds it are defined elsewhere in the package and runtime.
