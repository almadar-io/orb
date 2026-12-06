## What this file is for
Lines: 1-109

This file holds the units of the dispatch loop: one unit is a seed's start, one step of a seed, one delivery of the worklist or one repaint. It is a child module of dispatch_run and another impl RuntimeKernel block.

unit is the function drive.rs calls in its loop. It destructures the DispatchRun through a struct pattern with a trailing double dot, borrowing only the fields it needs, which is how Rust lets several parts of a struct be borrowed mutably at once. With no seed in flight, it first expands a tick plan that runs over every row, then takes the next plan from the front of a VecDeque. It begins the seed with begin_seed, optionally truncates scopes for an isolated step, and places any $MOUNT deliveries from the preamble in front of the first seed's worklist, pushing in reverse so order is kept. If no plans are left it begins the preamble, program deliveries or asker deliveries, and otherwise returns Flow::Done.

With a seed in flight, it holds the dispatch stamp, locale and origin, enters the program session, asker session, store seam and program step guards when the run needs them, steps the seed, moves any program and asker inbox items into the run, settles identity, theme, memory, gpu and the kernel step, and releases the origin. The final match turns Flow::Done of the seed into Flow::More for the run, clearing the seed.

```mermaid
stateDiagram-v2
[*] --> NoSeed
NoSeed --> InFlight : begin seed
InFlight --> InFlight : step seed
InFlight --> NoSeed : seed done
NoSeed --> [*] : nothing left
```

## Holding the stamp and expanding ticks
Lines: 111-216

hold_stamp returns the outer stamp if one is held, else sets the clock and returns a DispatchStamp whose Drop clears it, so one dispatch has one at-now. hold_locale does the same for the locale, returning an Option of LocaleGuard. The pub(in crate::kernel) visibility restricts a function to a named module path.

expand_tick_rows replaces a front plan that covers every row with one plan per row. It lists the trait's entity rows from the entity source, returns Err(Fault::Suspended) if the listing suspended on I/O, filters rows through send_tick_rows, which hands rows owned by other kernels away, and pushes one SeedPlan per kept row in reverse onto the front. TickSeed with struct update syntax overrides all_rows and state_entity. begin_program_deliveries and begin_announce build a SeedRun that only delivers, with an announce event as its seed.

## Beginning a seed
Lines: 218-304

begin_seed destructures the SeedPlan and works out the entity id, then takes the awaiting sidecar off the payload and syncs the mount lifecycle, which may release deliveries held for traits the client has since initialized. Those go out first.

The seed bubble (section 158) fans a UI-originated emit to every scope on the embed chain, innermost first, so seed_scopes holds the trait and its ancestors from the embed index. EXEC-SEED-3 says a lifecycle seed or tick runs on its own trait only. The dispatch memory is seeded from a client log, and the seed delivery record is built. The starting stage is Scopes with an empty worklist, or Released when held deliveries came out of the mount.

## Stepping a seed through its stages
Lines: 306-435

step_seed matches on the stage enum, borrowing the stage mutably, and moves between its three stages. In Released it runs cascade_unit until the worklist drains, then switches to Scopes. In Scopes it first runs any pending row drop, then, for the scope at the current index, reads the current state and frame, checks the visited set to skip a repeat, and runs either process_tick_in_dispatch or process_event_in_dispatch. A TraitNotFound is tolerated as a trait that only serves as a listener source, any other fault propagates. A payload that breaks the emitter's declaration is refused with Fault::Kernel(KernelError::PayloadInvalid).

It then builds follow-ups with step_followups, takes queue directives, and, unless the step is isolated, extends the own, fanned and directive lists, records the delivery and transition in memory and pushes the released outcome. When every scope has been tried, own and fanned are chained into one queue, reordered by directives and turned into the Main stage. In Main it runs cascade_unit and returns Done when it reports false.

## The one cascade body and repaints
Lines: 437-559

run_cascade is the shared breadth-first body: drain the queue, process each item through process_event, and fan out its emits and declared listeners. The comment says it is the single owner of cross-trait fan-out, so dispatch and apply_server_response build on one loop, not two copies that could drift. It loops on cascade_unit, where Ok(true) means more and Ok(false) means done.

repaint_unit re-renders one embedded child under the payload its composer gave it. It skips a child already visited by using a lock on the shared visited set, works out the child's lifecycle event with repaint_lifecycle_event from the callsite_capture module, and processes it with process_event_composed. A suspended repaint puts the item back at the front of the queue and returns Err(Fault::Suspended). It then pushes the grandchildren in reverse, filtered by the effects that compose them, so a deeper capture child repaints after its parent.

## Delivering one item of the worklist
Lines: 561-860

cascade_unit delivers the next item, and the doc comment gives the contract: Ok(true) when more remains, Ok(false) once drained or cut at the cap, and a delivery that needs missing I/O is put back at the front with nothing committed.

It first runs a row drop. It then diverts items: a delivery from a viewer's session to a boot trait goes to the program inbox, and a program-session delivery to a per-session trait goes to the asker inbox (EXEC-DIST-9). EXEC-CONC-10 sends a delivery to another owner as a message, through a UnitOwner enum with Send and Here variants, and keeps the owner's turn for the unit in a variable named with an underscore prefix. The settle pass is counted. A repaint item goes to repaint_unit, and a delivery that the mount lifecycle holds is stored until init.

A listener with a key resolves its row, reads the session user only if the key names it, creates a missing keyed row and queues a row init event ahead of the delivery. The visited set skips an identical delivery and records it as collapsed (EXEC-QUEUE-4). A listener guard is checked with listen_guard_passes. The cascade cap, CROSS_TRAIT_CASCADE_CAP or CROSS_TRAIT_DISPATCH_CAP, truncates the run, logs an error with the names dropped and records a CascadeCut on the last outcome.

Otherwise the event is processed with follow_on set, step_followups queues what comes next, memory records the delivery, released mount deliveries are added, own items are pushed in reverse to the front for the same-trait cascade and fanned items are appended. This function is called by drive.rs through unit, and run_cascade is also called by apply_server_response in client_leg.rs.
