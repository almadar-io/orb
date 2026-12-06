## What this file is for
Lines: 1-21
This file is the renderer's view of the event bus types. The bus envelope is owned by @almadar/core, and the header says the UI package no longer owns its own event type: it was folded into core's BusEvent so every package agrees on the same shape.

The import statement pulls five types from core with import type: BusEvent, BusEventSource, BusEventListener, EventPayload and Unsubscribe. The export type statement then re-exports them under the same names, so the rest of the renderer imports from this local path. Type only exports vanish at compile time. EventListener is a deprecated alias of BusEventListener, marked with a deprecation tag in a doc comment, kept so older imports still compile.

```mermaid
flowchart LR
A[core types] --> B[event-bus-types]
B --> C[EventBusProvider]
B --> D[useEventBus]
```

## The context contract
Lines: 23-77
EventBusContextType is an interface with five members, each a function typed as a property. emit takes a type string, an optional EventPayload and an optional BusEventSource, and returns nothing. The comment says payload shapes for patterns are structural subtypes of EventPayload, so components pass them in without casts; structural typing means a type is accepted if it has the needed fields. on subscribes to one type and returns an Unsubscribe function. once does the same but fires one time. hasListeners reports whether a type has listeners. onAny is marked optional with a question mark, so a bus implementation may omit it, and callers must check before use, as the bus ingress hook does.

The EventBusProvider implements this interface, and the extended context type in that file adds deprecated selection methods. Hooks and organisms across the renderer import these types from here.
