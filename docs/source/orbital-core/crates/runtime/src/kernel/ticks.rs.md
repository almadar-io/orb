## What this file is for
Lines: 1-67
This file adds the tick side of the kernel: finding a trait's declared tick and running it in a turn or a dispatch. It extends RuntimeKernel with another impl block and imports the parent module's names.

TickRow is a public struct, deriving Debug, Clone, PartialEq and Eq, naming one row a firing covers: the row it frames, or None for a runtime entity with no rows, and the entity id under which the trait's state is held. tick_of reads the trait definitions under a read lock, uses the question mark inside an Option-returning function to bail out with None, and returns a clone of the tick definition. tick_entity_type returns the linked entity, or one named after the trait.

tick_rows works out which rows one firing covers (rule EXEC-TICK-5). It maps row ids to TickRow values, with state held under the row for a keyed trait and under the held name otherwise. A keyed trait with no rows gets none, and a non-keyed runtime entity with no rows gets one firing with no row.

## Pending ticks and the tick context
Lines: 69-152
pending_background_ticks lists the background ticks that name their states and are waiting because the trait's singleton instance is in one of them. A tick naming no state runs in every state and is never pending.

process_tick runs one scheduled tick through the same effect path as a transition, so there is no parallel walker. It forwards to process_tick_in_turn. tick_context builds the binding context a tick reads: an empty payload, the session user, the state, the time, the current theme, the pages, then the viewer's i18n through with_viewer_i18n, and the entropy, memory and introspection handles. The builder pattern chains method calls that each take and return the builder. The configuration defaults are bound to the user, and the row's entity is set when it is not null. instant_reached and instant_of evaluate a deadline tick's at expression, parsing an ISO string; anything that is not an instant leaves the row unarmed.

## Running one tick
Lines: 154-365
process_tick_in_turn enters the lane, a guard that serializes work, with the question mark, and maps a Fault into a KernelError. process_tick_in_dispatch wraps the unmetered run with cost measurement through Option map and CostStart::finish.

process_tick_unmetered begins a dispatch, makes sure the trait is loaded, and finds the trait definition and the tick, returning typed errors through ok_or_else. It reads the state under a write lock held in a block, so the lock ends before the effects run. The tick is skipped, returning a ProcessEventResult with executed false, when afterEntryMs has not passed (rule EXEC-TICK-8) or the current state is not in appliesTo. It then builds the context, returns Fault::Suspended if the port awaits the host, and checks the deadline and the guard through the one evaluator. When the tick runs, the step site is set around execute_effects_with_entity, the set fields are merged into the entity, render results are resolved, relation options injected, remote emits delivered, and the merged entity written back, so untouched fields are not dropped. The result carries the emit source with the tick name added.

```mermaid
flowchart LR
A[process_tick] --> B[process_tick_in_turn]
B --> C[process_tick_in_dispatch]
C --> D[process_tick_unmetered]
D --> E[execute effects]
```

## Dispatching a tick
Lines: 367-493
dispatch_tick is the tick twin of dispatch_with_server_leg. It runs the tick's effects, then takes each emit through the normal cascade without running the emitter as a seed, so its last render is not repainted. It enters the lane and calls dispatch_tick_unrepainted, then rerender_stale when the tick executed. dispatch_tick_unrepainted lets a host frame running many ticks call the repaint pass once after the last tick.

dispatch_tick_own runs only the tick's own effects. It snapshots the pre-tick row, runs process_tick_in_turn with the lane's turn, and drains the server leg collector. The delegated effects are split by partition into browser data effects and server ones. Server work in a browser-run tick is an error that validate should have rejected, so it is counted and logged. Browser effects become one EventRequest with a runTick field, built with struct update syntax from Default.

## Emits of a tick
Lines: 495-587
dispatch_tick_emits takes each emit an executed tick ran through the cascade. It returns early when nothing executed or no emit ran. It loops over non-failed effect results, with let-else extracting the Emit variant. get_or_insert_with computes the dispatch mode and emit source once. For each emit it takes snapshots, builds a queue from own and fanned follow-ups with chain, and runs run_cascade with fresh visit and memory trackers. It builds a response and a client dispatch with finish_client_dispatch, and pushes a TickEmit. Hosts call dispatch_tick on each frame; the tick clock decides which ticks are due and this file runs them.
