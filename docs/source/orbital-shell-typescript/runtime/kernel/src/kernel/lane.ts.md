## What this file is for
Lines: 1-13
This tiny file defines one error class for the dispatch lane, the one-at-a-time ordering the kernel imposes on dispatches. LaneHeldByParkedDispatch extends Error and has two readonly fields, the ticket number and the event name.

## The class
Lines: 1-13
The constructor takes a ticket and an event and builds its message with a template literal: the dispatch is parked holding the lane on this thread, so it must be resumed or dropped before another dispatch starts. It sets the name and stores both fields. Setting name makes the error identifiable by type in logs. Carrying the ticket and event as typed fields lets a caller report which dispatch holds the lane without parsing the message.

```mermaid
classDiagram
Error <|-- LaneHeldByParkedDispatch
```

## How the crate uses it
Lines: 13-13
The kernel engine file imports it and throws it from the assertReentry closure when a handler tries to start a dispatch while its own flight still holds the lane. The package index re-exports it.
