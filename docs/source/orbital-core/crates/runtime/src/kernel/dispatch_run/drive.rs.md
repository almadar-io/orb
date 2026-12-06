## What this file is for
Lines: 1-24

This file drives a DispatchRun, either straight through or resumably, and handles the seeds a store driver answers. It is a child module of dispatch_run and starts with use super::star, which brings in the run types and the kernel names. All of it is one impl RuntimeKernel block.

run_straight_through takes the run by value as mutable and loops over unit, the one-step function in the units file. The result of each step is matched: Ok with Flow::More continues, Ok with Flow::Done observes the dispatch, re-arms deadlines and returns the outcomes with std::mem::take, which moves a field out and leaves a default in its place, and an Err fault becomes a KernelError. This is the blocking host path, where handlers answer at the I/O point, so there is no suspension and no replay. The cost scope guard is bound to an underscore name and lives for the whole loop.

## The resumable loop
Lines: 26-90

drive_resumable takes a DispatchContinuation and returns Result of Progress of DispatchOutcomes, or a DispatchError. Progress is an enum with Done and Await variants, and Await carries the continuation back so the host can answer and call again. This is a hand-written resumable computation: instead of async and await, the run is data that can be put down and picked up.

Each pass of the loop first enters guards: program session, asker, store seam and program step scope. Each is created with then on a bool, which yields an Option guard that drops at the end of the pass. It then takes the pending store seeds, and if there is no store leg in flight, pops a seed to send. If there are no child runs it tries start_keyed_children, and if there are, picks the first with a reply ready, parks the continuation on the first missing answer, and drives the child recursively with drive_resumable.

```mermaid
stateDiagram-v2
[*] --> Seeds
Seeds --> Children : seeds sent
Children --> StoreLeg : children done
StoreLeg --> Unit : leg answered
Unit --> Await : asks pending
Unit --> Done : flow done
Await --> Seeds : host answers
```

## Store legs and replaying a step
Lines: 91-251

A store leg holds an ask, an optional driver continuation, a seed origin and a wait object. The code destructures it from a box with let and a pattern. A follower whose shared read is not ready parks, or runs its own driver. Otherwise the driver continuation is driven under a wait guard, and a store reply is built with store_reply and pushed on the journal as an Exchange.

After the store work, the step is replayed. A provisional commit left by a suspended step is rewound with rewind_provisional so the step replays from the state it left, then io.run_step_reading runs one unit with the journal of recorded answers and returns the result and an end record of pending asks, store asks, reads and divergence. A match on the replay option and the suspended flag restores or keeps the held state. If the run diverged from the journal, the loop returns DispatchError::Resume. A suspended step that nevertheless committed is an Internal error. Otherwise the pending asks are numbered and returned as Progress::Await. A Done flow observes the dispatch, re-arms deadlines and offers a reply to waiting store asks.

## Splitting a run into children
Lines: 253-392

EXEC-CONC-1a lets the kernel start concurrent runs for independent work. start_mount_children turns a mount's $MOUNT deliveries to two or more traits into one run per trait. It collects trait names, sorts with sort_unstable, dedups, and groups items in order with iter_mut and find. start_seed_children does the same for seeds, unless a tick plan keeps the run whole. start_keyed_children runs the first two and, for a viewer run that has only program deliveries left, groups the deliveries by the keyed row each resolves to. A row key that does not resolve leaves the deliveries in one run, with a debug log. The zip of items and rows pairs each delivery with its row, and each group becomes a child run through run_of and continuation_of.

## Store seeds and the driver
Lines: 394-545

pending_store_seeds returns every registered seed not yet landed, each under a fresh ask key. seed_leg_for builds a store leg for a seed, or logs and, for an index-ensure ask, records an index failure and forgets the seed. seed_landed records an ensure failure or success, reports a seed row, and removes the seed. own_store_leg handles a follower whose shared read never replied.

store_driver_run maps an ask to a driver verb through the store_driver module, finds the driver orbital's traits, uses discover_handlers, and requires exactly one handler through a slice pattern in let-else: let open bracket target close bracket equals handlers.as_slice(). It then builds a driver continuation marked as program session. report_seed warns about rows not created, and store_failed builds a failure answer.

## Reading the driver's reply
Lines: 547-615

store_reply forgets the ask frame, and for an ensure ask delegates to ensure_reply. Otherwise it looks in the outcomes for an Emit effect whose event is one of the seven reply names in a const array, and whose payload's reply key matches the ask key, using find_map. A match goes to answer_for and checked_answer, and anything else becomes a failure answer saying the driver sent no reply. ensure_reply does the same for the indexes ensured and store failed events, returning Wrote with Ok or Err.

The kernel calls these functions from the entry and units files, and from hosts through the resumable module, which exposes drive_blocking. The types DispatchContinuation, StoreAsk, StoreLeg and IoAnswer are defined in the resumable module.
