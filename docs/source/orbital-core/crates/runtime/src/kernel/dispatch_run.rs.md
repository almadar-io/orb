## What this file is for
Lines: 1-20

This is the root of the dispatch loop module. The header says a dispatch is a DispatchRun: the seeds to deliver and, for the seed in flight, its worklist, visited keys, dispatch memory and place in the seed's stages. The loop moves the run one unit at a time, one delivery of the worklist or one seed scope, and a unit commits only once all its I/O is answered. A blocking host runs the units straight through. An async host runs each with the answers recorded so far and gets Progress::Await at the first answer missing.

The file declares three submodules at its end, entry, drive and units, which hold the bulk of the loop. This file keeps the shared types. It imports from the resumable module (the types that let a host answer asks), the envelope types and the value map.

## Faults and the worklist
Lines: 21-82

Fault is a crate-visible enum with two variants: a Kernel error and Suspended, meaning an I/O answer the unit does not have yet. A From implementation lets the question mark convert a KernelError into a Fault automatically. into_kernel turns Suspended into an Internal error for callers outside a resumable run.

Cascade holds a VecDeque queue of CascadeItem values, a step count, a wide flag and a queue of row drops. A VecDeque is a double-ended queue, suited to taking items from the front. settle_pass tracks EXEC-QUEUE-4: a worklist that drained after holding more than one item ends a settle pass and resets the step count.

Stage is an enum with three variants, Released, Scopes and Main, each carrying different data. This is a state machine encoded as an enum: the seed moves from the released stage, to seed scopes with own and fanned items and queue directives, to the main cascade.

```mermaid
stateDiagram-v2
[*] --> Released
Released --> Scopes : seed steps
Scopes --> Main : queue formed
Main --> [*] : drained
```

## Seeds and the run
Lines: 84-185

TickSeed names a tick to fire instead of an event. SeedPlan describes a seed: trait, entity id, event, payload, delivery record, log, lifecycle targets and optional tick. SeedRun is the seed in flight, with the entity, payload, time, scopes, visited keys, memory, stage, tick, whether it steps in the program session or for the asker, and a tracing span.

AskerDeliveries and Preamble hold deliveries for a viewer's per-session traits and the route mount's $MOUNT deliveries (EXEC-SEED-7). Preamble is boxed in DispatchRun because the layout is pinned by size tests. DispatchRun holds the trace seeds, a queue of plans, the preamble, the seed in flight, outcomes, locale, origin, a provisional commit left by a suspended step (G-CROSS-259), program and asker deliveries, whether the run is in the program session, whether it is isolated to one step, and a span. dispatch_id returns the origin sequence number and parked_event names the event of a parked seed. Flow is a two-variant enum of More and Done.

## Inbound envelopes
Lines: 187-283

InboundStart is a public enum with Declined carrying a verdict, and Admitted carrying a boxed Result of Progress or DispatchError. The Box keeps the enum small.

dispatch_envelope runs an inbound Envelope as a fresh dispatch carrying its hop and causal id, so emits continue the chain (EXEC-QUEUE-9). It enters the lane and returns a Down verdict if that fails, admits the envelope, checks the receiving listener's when guard with envelope_listen_passes, builds a run with run_of_envelope and runs it straight through, mapping the result to Accepted or a Rejected verdict.

envelope_listen_passes uses a let-else with a tuple pattern of three options to return true for an envelope that names no heard emit. start_dispatch_envelope is the resumable twin and returns InboundStart. run_of_envelope builds a run with run_of_each and marks it inbound.

## How the crate uses it
Lines: 285-289

use super::lane brings the lane module in, and mod entry, mod drive and mod units declare the submodules, whose files are drive.rs, entry.rs and units.rs in the dispatch_run folder. Hosts begin runs through entry and units step them. The Fault type is used across the kernel, for example in dispatch.rs, where process_event converts it with into_kernel.
