## What this file is for
Lines: 1-35
This module tracks guard evaluations for debugging. It keeps a bounded history in memory and lets UI code subscribe to changes, in the same style as the debug event registry in this folder. It imports the FieldValue type from core.

GuardContext is an interface with optional trait name, a type restricted to transition or tick, transition endpoints and a tick name. It also has an index signature, so extra keys are allowed as long as their values are FieldValue or undefined. GuardEvaluation has an id, trait name, guard name, expression text, boolean result, context, timestamp and the input values used.

Module-level state holds the history array, a Set of listeners and MAX_HISTORY, set to 100. notifyListeners calls every listener.

## Recording evaluations
Lines: 36-57
recordGuardEvaluation takes an Omit type: a GuardEvaluation without id and timestamp. Omit builds a new object type that leaves out named fields, so the caller cannot supply values that the function owns. The function spreads the evaluation into a new entry, adds an id made from the time and a random base-36 string, and a timestamp. It puts the entry first with unshift, removes the oldest with pop when over the cap, and notifies listeners.

```mermaid
flowchart LR
A[recordGuardEvaluation] --> B[guardHistory]
A --> C[listeners]
B --> D[getGuardHistory]
B --> E[getGuardEvaluationsForTrait]
```

## Reading and subscribing
Lines: 58-81
getGuardHistory returns a copy of the list. getRecentGuardEvaluations slices the first count entries, and getGuardEvaluationsForTrait filters by trait name. subscribeToGuardChanges adds a listener and returns a function that removes it. clearGuardHistory sets the array length to zero and notifies.

A guard panel in the debug UI, defined elsewhere, subscribes and reads, and the runtime code that evaluates guards calls recordGuardEvaluation.
