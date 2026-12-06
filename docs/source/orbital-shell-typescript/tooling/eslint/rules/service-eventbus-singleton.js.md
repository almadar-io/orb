## What this file is for
Lines: 1-30

This ESLint rule prevents creating more than one EventBus instance. Split buses mean events emitted by the .orb schema never reach listeners on the other bus, so the rule points authors to the singleton in the eventBus module. The file uses the Node path module.

ALLOWED_FILES is a Set of six file names that may construct the bus: eventBus, eventBusTransport and event-bus, each in ts and js form. The meta declares a problem rule in the Almadar Services category with one message, duplicateEventBus. The schema is empty.

## Scoping
Lines: 32-40

create reads the filename and its base name with path.basename. It returns an empty visitor if the base name is in the allowed set, and also for test and spec files, matched by a regular expression on the extension. Tests may build their own buses.

```mermaid
flowchart LR
A[ALLOWED_FILES] --> C[visitor active]
B[test files] --> C
```

## The NewExpression visitor
Lines: 42-53

The visitor runs for each new expression. If the callee is an Identifier named EventBus, it reports. Only the exact class name is matched, so a subclass or an aliased import is not caught. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[new expression] --> B[callee EventBus]
B --> C[duplicateEventBus]
```
