## What this file is for
Lines: 1-12
This file defines the shared result and info types the runtime kernel produces. When the kernel runs one event through a trait it returns a ProcessEventResult, and this file also holds the smaller records around it. There is almost no logic here; it is mostly data definitions plus a few helpers. It imports types from sibling kernel modules, from orbital_core_base and from the evaluator's state machine types.

## The runtime singleton helpers
Lines: 13-40
RUNTIME_SINGLETON is a constant string that begins with a NUL character, so no real row id can equal it. A row whose id is literally singleton therefore keeps its own state, EXEC-DATA-2. null_payload returns a shared Arc<Value> of Null kept in a static OnceLock, a cell that is initialised once and then read, so a tick or a repaint allocates no payload. Arc::clone just bumps the reference count.

public_entity_id borrows a string and returns a borrowed string, either the literal singleton or the same input; the lifetime elision rule ties the output to the input. frame_row uses then_some on a bool to return Option<&str>, and store_row_id reuses public_entity_id.

## ProcessEventResult
Lines: 41-123
ProcessEventResult derives Debug and Clone and has one field per fact about a step: whether it executed, the previous and new state, the effect count and results, the entity data, the linked entity, the event, the payload as an Arc, an optional DeliveryEntry, the arm and transition indices, ids, guards evaluated, effect runs, cascade information, collapsed visits, consumed emits, the emit source, a failure message, the callsite payload, the written fields and an optional cost. Option marks things that may not exist, such as the event of a blocked transition. Fields hold Arcs in places, so a long cascade keeps one copy of a large value and not one per step.

```mermaid
classDiagram
ProcessEventResult --> EffectRun : effect_runs
ProcessEventResult --> DeliveryEntry : entry
ProcessEventResult --> CollapsedVisit : collapsed
ProcessEventResult --> CascadeCut : cascade_cut
```

## Methods and effect runs
Lines: 124-183
written_values returns impl Iterator with a lifetime tied to self; it flattens the written fields into pairs of name and value references. released consumes self by value and returns it with large values cleared: each Set loses its value, and a Persist or PersistBatch that the host did not take over loses its rows. It matches on a mutable reference to the effect enum, and match guards test whether the effect was delegated. Taking self by value lets the method mutate and return it without a clone.

EffectRunStatus is an enum of Executed, Failed and Skipped. EffectRun records an authored effect with its status, an error text, a typed code, whether a failure was routed to an emit.failure path, nested runs for compound effects in an Option<Vec<EffectRun>>, which is a recursive type made finite by the Vec, and a cost. DeliveryEntry holds the entity before, an optional entity after, and the dispatch view.

## Info types and how the crate uses them
Lines: 184-263
OrbitalInfo and RuntimeStats derive Serialize so they can be sent as JSON. EntitySummary holds a name and a Shared Vec of fields, and OrbitalDetail deliberately holds only a summary, because cloning a large table on every dispatch's route cost time. CollapsedVisit records a delivery EXEC-QUEUE-4 skipped as a repeat. CascadeCut records the step cap, a trait and an event, and its message method formats a readable sentence with format!.

The dispatch, cascade and response code in other kernel files build and read these types; this file only defines them.
