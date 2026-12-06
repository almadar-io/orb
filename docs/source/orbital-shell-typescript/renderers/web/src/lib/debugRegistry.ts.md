## What this file is for
Lines: 1-35
This module is a central, in-memory event log for debugging. It keeps a bounded list of events and lets UI code subscribe to changes. It imports only the FieldValue type from core.

DebugEventType is a union of seven string literals, from state-change to info. DebugEvent holds an id, a type, a source, a message, optional data as a record of FieldValue, and a timestamp. The module-level state is a mutable array events, a Set of listeners and MAX_EVENTS set to 500. Because it is module state, the log is a singleton shared by every importer in the page. notifyListeners calls every listener with forEach.

## Recording events
Lines: 36-84
logDebugEvent builds a DebugEvent with an id made from the time and a random base-36 string, puts it at the front with unshift so the newest is first, and removes the oldest with pop when the list is over 500. It then notifies listeners.

The typed helpers each call it with a fixed type: logStateChange formats from and to with an arrow, logEventFired, logEffectExecuted, logError, logWarning and logInfo. They use the nullish operator to turn missing values into null, since FieldValue has no undefined.

```mermaid
flowchart LR
A[logStateChange] --> D[logDebugEvent]
B[logEventFired] --> D
C[logError] --> D
D --> E[events list]
D --> F[listeners]
```

## Reading and subscribing
Lines: 85-110
getDebugEvents returns a copy of the array via spread, so callers cannot change the log. getRecentEvents slices the first count entries; getEventsByType and getEventsBySource filter. subscribeToDebugEvents adds a listener and returns a function that removes it, the standard unsubscribe-closure pattern that fits React effect cleanup. clearDebugEvents sets length to zero, which empties the array in place, then notifies.

A debug panel component, defined elsewhere, subscribes and reads here; the runtime code calls the log functions.
