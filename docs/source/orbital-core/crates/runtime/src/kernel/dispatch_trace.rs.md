## What this file is for
Lines: 1-37

This file defines the trace records a dispatch leaves behind: what arm fired, which guards ran, each effect's status, emits and cost. A host or a debugger reads these through a stream. It is a module in the kernel directory that depends on ProcessEventResult from the crate root, and a cfg guard imports the std prelude when std is off.

TraceTransition derives Debug, Clone, PartialEq, Serialize and Deserialize, with rename_all camelCase so field names match the wire. A rename turns trait_name into trait, since trait is a keyword. Optional fields that are skipped when absent use skip_serializing_if with Option::is_none, and default makes them optional on input. Under the test and ts-export features, a cfg_attr adds ts_rs::TS and ts attributes, so TypeScript types come from the same struct. The fields cover ids, fingerprints, from and to states, the fired arm, guard results, effects, emits, collapsed deliveries, failure and cost.

## Small record types
Lines: 39-100

TraceCollapsed records a delivery EXEC-QUEUE-4 skipped as an exact repeat. TraceGuard holds the arm, whether it passed, the expression and value as serde_json values, and an error. TraceEmit and TraceEffect carry JSON payloads; TraceEffect adds the operator name, a status string and an optional cost.

without_cost returns the transition as a stream that did not ask for cost sees it (EXEC-COST-1): it clones the value and clears the cost fields, with a mutable loop over the effects.

```mermaid
classDiagram
TraceTransition --> TraceGuard : guard results
TraceTransition --> TraceEffect : effects
TraceTransition --> TraceEmit : emits
TraceTransition --> TraceCollapsed : collapsed
```

## Building a transition and the dispatch record
Lines: 102-201

transition_of builds a TraceTransition from a ProcessEventResult. Entity ids go through public_entity_id, guards are mapped to a debug string and a TraceGuard, effect runs to TraceEffect values with the operator from the effect's operator method, and emits come from filter_map over the effect results, keeping only Effect::Emit with a match. The collapsed list is built with then so it is None when empty. expect is used where serialization is known to succeed, and unwrap_or with Null where it may not.

TraceSeed and DispatchTraceRecord are the seeds and the whole dispatch. DispatchObserver holds three boxed closures with the Send and Sync bounds: enabled, cost and completed. Boxed closures let a host plug in behavior without a generic type. The doc says the observer runs before the dispatch lane releases and must not dispatch into the kernel.

## Seed summary and the trace feed
Lines: 203-295

seed_summary returns the seeds as Trait.EVENT joined with plus signs, the first seed's row or the word singleton, and the trait names.

TraceFeed derives Default and holds atomics for the on and cost flags and a sequence counter, and a mutex-protected list of TraceItemViews. It is the trace a kernel keeps for a host with no journal of its own, such as the browser (EXEC-DIST-14). observer takes self as Arc of Self, a receiver type that lets it clone the Arc into each closure with the move keyword. set_on, set_cost, take and take_views use atomic load and store with SeqCst, and core::mem::take to hand over the list. record builds one JSON item per dispatch with the json! macro, in a plain view without cost and, when any outcome was measured, a costed view.

## The answer context
Lines: 297-317

kernel_local! declares a thread-local-like static holding a Cell of an optional u64, the dispatch id of the answer being handled. answer_dispatch_id reads it. AnswerContext::enter sets a new id with replace and remembers the old one, and its Drop restores it, so nested answers restore the outer dispatch.

## Tests and how the crate uses it
Lines: 319-398

The tests show the feed records only while on, hands each item once in order and drops items when stopped. They show the answer context restores the outer id after nested answers and follows keyed workers and inline answers through answer_batch.

The kernel's observe_dispatch in entry.rs builds a DispatchTraceRecord and calls the observer, cost_tests.rs uses TraceFeed, and hosts read the stream. The ProcessEventResult type is defined elsewhere in the crate.
