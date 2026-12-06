## What this file is for
Lines: 1-26

This file is the client role of the runtime kernel: server legs and where they run, seeds, awaiting traits, and folding the server's response back into a client kernel. It is another impl RuntimeKernel block, kept in its own file inside the kernel module, and it begins with use super::star to see the parent's names.

Two types are declared at the top. MountPlan derives Debug, Clone and Default and holds the seeds a mount still runs here and the restored rows of traits restored from a carried state. ClientDispatchBegun is crate-visible and holds a LaneGuard, the trait, entity id, event, payload, mode, optimistic snapshot and the pre-dispatch seed row. Holding a guard in a struct is the RAII idiom: the lane is held until the value is dropped.

## Beginning, running and finishing a client dispatch
Lines: 27-185

dispatch_with_server_leg is the public entry. It calls begin_client_dispatch, which enters the lane, finds the trait definition and turns a missing one into KernelError::TraitNotFound with ok_or_else and the question mark. It reads the dispatch mode, takes an optimistic snapshot before anything commits when the mode is RuntimeOptimistic, and always records the pre-dispatch row for the leg to replay from.

If the program has a lolo dispatch kernel, the dispatch goes through run_client_dispatch_through, which sends a KERNEL_DISPATCH event to that kernel trait and collects the outcomes in client_run behind a write lock. Otherwise run_client_dispatch runs the cascade natively with dispatch_in_turn. finish_begun_client_dispatch then builds the response, folds in stale rerenders and calls finish_client_dispatch with a LegSeed struct, and finally drops the lane. announce_with_server_leg does the same for a browser kernel's own mount event.

```mermaid
sequenceDiagram
participant C as Caller
participant K as Kernel
participant L as Lane
C->>K: dispatch with server leg
K->>L: begin client dispatch
K->>K: run cascade
K->>C: client dispatch
```

## Deciding which legs a dispatch posts
Lines: 187-586

finish_client_dispatch is the long heart of the file. It destructures a LegSeed, drains the ServerLegCollector, computes the residence of the drained effects, and refuses a dispatch that mixes browser-stored data with server data. It then decides which traits owe the host work: traits that delegated effects, traits whose guards read the viewer, and traits painting relation options the browser has no rows for.

Many closures are defined inside one function: client_only, rides_leg_of, rider_rows, delivery_leg, seed_replay and reaches_server. Closures capture variables by reference and can be passed or stored in a local, which keeps all of that logic in one scope. If the seed trait itself delegates, a replay leg is built first, then delivery legs for held asks from client-only emitters. Otherwise the function walks the steps in order and uses chain_needs_server and a covered set to post a leg for the first server trait only. A hybrid trait that delegated server-only effects is logged with tracing::error and dropped.

The result is a ClientDispatch carrying the response, legs, outcomes, seed, mode, snapshot, awaiting traits and an optional StatefulLeg. Struct update with Default fills EventRequest fields not set explicitly.

## Awaiting traits and follow-on legs
Lines: 588-739

awaiting_init_value returns the server-backed traits of the mount still awaiting their lifecycle event, sorted, as a Value array. fold_follow_on_legs computes the legs a fold of the server's answer owes the host, one per trait whose arm delegated an effect. It builds a chain of trait and emitter pairs, and a long if-else ladder decides for each step whether it posts. The result is a Vec of EventRequest, or a KernelError if the lane cannot be entered. The lane guard named with an underscore prefix lives until the function ends.

## Residence helpers and collector access
Lines: 741-831

leg_residence folds a list of effects with LegTouch from orbital_core_base, giving a LegResidence of Server or Browser and a flag for a mix, which is refused. all_browser_data checks the same through browser_data_effect. awaiting_of lists each non-local trait a local run executed, by its first firing. guards_read_viewer scans a trait's guards for the at-user sigil with any_string. drain_server_leg_collector and server_leg_collector reach the concrete ServerLegCollector from the configured delegate by as_any and downcast_ref, which is Rust's runtime type test on a trait object.

## Folding a server response
Lines: 833-1110

apply_server_response and apply_server_response_with merge the response into the kernel. The first step checks each data row against its entity with rows_misfit and refuses the whole response before writing, using find_map over flattened options. Rows are then written, persist results replace the browser's held copy, and host paints are recorded as the newer render unless the client has stepped its trait past them (stale_host_paints).

Frame deltas are applied with apply_server_frames, with a closure kept_here deciding which traits keep the client's copy. Reported states are written through transition_to, skipped when the host's report does not continue from the client's state. Emitted events are then queued as CascadeItem values: the emitter's own arm if the host did not run it, otherwise listener targets, trimmed when the host already fanned out. Finally run_cascade runs the queue.

## Delivering emits and mount planning
Lines: 1112-1273

deliver_emit_to_listeners and deliver_origin_emit_to_listeners share a private deliver_to_listeners that takes a bool for whether the emitter ran. It collects listener targets and runs the cascade only for them. std::slice::from_ref avoids allocating when passing one name as a slice.

prepare_mount returns a MountPlan, following EXEC-DIST-9. It uses iterator chains with into_iter and flatten over optionals to find which carried traits were restored, seeds the restored traits and browser-run seeds with seed_leg, folds rider rows, drops stale deferred asks, and returns seeds still to run.

## Seeding a leg
Lines: 1275-1450

seed_carried_request seeds a server-role host before a request that is not a mount (EXEC-DIST-11), picking the entity id from the request or the carried row. seed_leg holds each carried trait at its from state via the state manager's transition_to, and folds each carried row into its trait's frame, skipping a persisted shared entity addressed by id. browser_held narrows a carried row to the fields a stateful host's browser reads. rewind_provisional and set_held_state restore or set a held trait state.

## The browser's view of a response
Lines: 1452-1608

client_view is the one projection a response takes on its way to a browser. It narrows frames, drops fetched rows only server traits used, drops renders of client traits, and filters emitted events to those a browser can use. std::mem::take moves a field out of a mutable struct leaving a default behind. browser_hears decides by rule whether a browser hears an emit, returning an Option of bool where None means only a pattern prop could name it. program_wide_emits returns emits from boot-only emitters that some browser-run trait listens to.

## Host reports, completions and helpers
Lines: 1610-1793

committed_here says a client-only or optimistic trait commits in the browser first. host_ran_from, host_reached and host_report_continues decide whether the host's report of a trait continues from the client's state (EXEC-DIST-4); host_ran_from has an explicit lifetime parameter tying its returned str to the response. stale_host_paints returns indexes of host paints to ignore. completion_push and browser_completion_payload serve deferred completions (EXEC-QUEUE-10). browser_runs tells whether any browser runs a trait.

The free function chain_needs_server takes a chain slice and a closure bound written as impl Fn, and asks whether the cascade from a step reaches one that needs the server. keyed_row returns a Cow, which borrows the row unless it must add an id, and wire_row_id maps the literal singleton to RUNTIME_SINGLETON.

The rest of the kernel and the hosts call this file: the client shells use dispatch_with_server_leg and apply_server_response, servers use seed_carried_request, prepare_mount and client_view. The tests in client_dispatch_tests.rs exercise these methods.
