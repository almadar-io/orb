## What this file is for
Lines: 1-27

This file keeps the path memory of one dispatch (Runtime Spec Clause 5.5), a twin of the almadar-runtime DispatchMemory. A guard or effect can read the event that arrived, the earlier events this trait received and the states it left, and this module stores them. It is part of the kernel module.

The cfg guard imports the std prelude when the std feature is off. The imports bring in Value, BindingContext, SharedLog from the eval crate, and the DispatchLog type from the effects response module.

DispatchView is a public struct deriving Debug, Clone and Default. It holds the current delivery in an Arc, which is a reference-counted pointer, and two SharedLog fields for previous events and previous states. Cloning the view clones only pointers, so each recorded step's view costs O(1) (G-CROSS-288), because the log is a prefix of the one shared log. apply copies these three fields onto a BindingContext so the evaluator sees them as at-event and the history bindings.

## Recording a dispatch's path
Lines: 29-81

DispatchMemory derives Debug and Default and holds a map from trait name to deliveries, a map from trait name to states left, and a count of deliveries. view builds a DispatchView for a trait: it clones the trait's logs, using unwrap_or_default when the trait has none. seed continues a dispatch that began elsewhere by rebuilding the logs from a DispatchLog with iter, map and collect. record_delivery drops the view, taking ownership so the shared prefix is released, then pushes the delivery on the trait's log through entry and or_default. record_transition records the state left only when from differs from to.

```mermaid
flowchart LR
A[DispatchMemory] --> B[view]
A --> C[record delivery]
A --> D[record transition]
B --> E[DispatchView]
```

## Tests and how the crate uses it
Lines: 83-121

The two tests check that recording a delivery never deep-copies the log a view shares. They hold a lambda value whose body is an Arc, and use Arc::strong_count to prove only one extra reference exists, so the view and the record share one delivery. The second test shows a view kept past the record keeps its own prefix while the append still copies nothing.

The kernel's dispatch code creates a DispatchMemory for each dispatch, passes views into process_event_in_dispatch, and records deliveries and transitions after each step. SharedLog is defined in the eval crate, not here.
