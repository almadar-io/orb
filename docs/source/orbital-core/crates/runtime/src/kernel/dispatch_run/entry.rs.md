## What this file is for and the blocking and mount entries
Lines: 1-298

This file holds the entry points of the dispatch loop: starting, continuing and resuming a dispatch, and the DispatchRun each one builds. It is a child module of dispatch_run and an impl block on RuntimeKernel. A static, DISPATCH_PEAKS, is declared at the top: a LazyLock of a std Mutex around a HashMap, keyed by the kernel's address and dispatch id, holding each run's memory peak window. It lives beside the run so the run itself does not grow (P-049). LazyLock runs its initializer on first use, here Default::default.

The first public function, dispatch, is the single entry the client bridge and server route call. It delegates to dispatch_continuing with no delivery and no log, and the doc comment explains why: without fan-out, an event sent to one trait never reaches a listener such as a modal (RS-G20).

dispatch_continuing continues a client-begun dispatch, where delivery is the target's at-event and log its history so far. dispatch_in_turn runs a dispatch on behalf of a lane turn (EXEC-CONC-0). All three funnel into dispatch_entered. It checks that a session owner is not holding a different kernel, using the tuple pattern of a None turn and a Some owner, then enters the lane, requires the payload to fit the declared event and builds a run with run_of_dispatch, then run_straight_through drives it.

dispatch_program runs a dispatch the program answers for and no viewer asked, such as an inbound hook, with the program flag set (EXEC-FIELD-3). start_dispatch_program is its resumable twin and returns a Progress. discover_handlers filters candidate traits by whether their held state has an arm for the event, and held_states maps traits to their current state names. dispatch_each delivers one event to a list of traits, each as its own seed.

start_dispatch_each is the resumable twin of dispatch_each, and forwards to a session owner when one exists, with owned_by tagging the progress. dispatch_mount runs a mount batch, each seed running its own lifecycle event in order, and a seed naming no registered trait is skipped. with_route_params merges a route's parameters into a payload with a tuple match over a route's params and the payload, where keys the payload carries win and a Null payload becomes the params, using an at-binding pattern.

dispatch_route_mount and dispatch_route_mount_crumbed run a route mount. The $MOUNT announcements for the route's listeners run first as a run with a Preamble, inside an Announcing guard, and settle before the first seed begins (EXEC-SEED-7). announce_browser_run_mount does the same only for client traits a browser runs, and returns the first trait served and its outcomes.

```mermaid
flowchart LR
A[dispatch] --> B[dispatch continuing]
B --> C[dispatch entered]
C --> D[run of dispatch]
D --> E[run straight through]
```

## Resumable entries
Lines: 300-466

start_dispatch, start_dispatch_mount, start_dispatch_route_mount and its crumbed variant mirror the blocking entries but return Progress, built with drive_entry. The pattern is repeated: forward to the session owner if present, enter the lane, check the payload, build a run and drive it. run_route_mount is for a host that settles deferred asks on threads of its own. It is generic over an error type E and takes a closure bound impl FnMut that runs one started dispatch to its end. It runs the announce dispatch, waits until every ask settles with a MountLineage, then runs the seeds.

resume continues a dispatch that returned Progress::Await. It forwards to the continuation's owner kernel if different, recovering the lane from the continuation, then accept_into folds the host's replies into the journal and drive_entry runs again.

## Driving an entry and the continuation
Lines: 468-603

drive_entry loops on drive_resumable. A dispatch parked on an in-place nested reply, with no requests, keeps looping, and when the lane is the outermost one it drops it, waits for the reply and re-enters. When the dispatch awaits host answers, drive_entry decides about the lane. If it parked only on keyed routed call-service asks, it has reached the declared async boundary: it commits and frees the lane (EXEC-CONC-0), holding the keys with keyed_parks. Otherwise the lane is parked in the continuation until the dispatch commits (EXEC-CONC-1).

parked_on_keyed_calls_only checks each request with a nested match and the all iterator method. continuation_of builds a fresh DispatchContinuation with an empty journal. run_of_dispatch first lets a guest control delivery rewrite the event, works out lifecycle targets for bus-excluded events, and decides whether the program is acting (EXEC-FIELD-1 and 3) before building one SeedPlan.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Parked : asks pending
Parked --> Running : resume
Running --> [*] : done
```

## Ticks, isolated steps and building runs
Lines: 605-866

start_dispatch_tick starts one firing of a tick. For a deadline tick with no entity id it steps only the rows whose instant has come, taken with take_due_rows, otherwise it builds one plan. start_crossing and start_tick_rows run deliveries and rows another owner sent (EXEC-CONC-10). tick_plan, due_tick_plan and step_tick_plan build SeedPlan values with a TickSeed.

start_isolated_step runs one step with no cascade, marking run.isolated, which is what a hosted guest's kernel/step runs (EXEC-METAL-7). step_self_run does the same inside a client dispatch run by the program's lolo kernel and adds the outcomes to client_run. run_of_each and run_of_mount build plans; the awaiting sidecar rides only the first seed. declare_boot_mount lets a server boot mount declare its seeds so an early seed's emit waits for a later seed's lifecycle step (EXEC-SEED-2).

run_of builds the DispatchRun with a tracing span built by debug_span, trace seeds, the locale and an origin, and, when an allocation meter is installed, records the peak window in the static map, recovering from a poisoned mutex with unwrap_or_else and into_inner.

## Observing a dispatch
Lines: 868-934

observed_cost_scope returns a cost scope only when an observer is enabled and wants cost, using the question mark on an Option and then on a bool. observe_dispatch ends the dispatch's memory record, closes the peak window if it opened on the same thread and logs the peak, offers replies, and, if an observer is enabled, builds a transition trace per outcome with the trait and orbital ids and definition fingerprints, then calls the observer's completed closure with a DispatchTraceRecord. The trace feed in dispatch_trace.rs is what usually sits behind that observer.

## The announcing guard
Lines: 936-944

Announcing is a struct holding a reference to a lock, with the lifetime a. enter sets the announcing flag on the mount lifecycle to true and returns the guard.

## Dropping it
Lines: 946-950

The Drop implementation clears the flag, so EXEC-SEED-2 holds nothing until the announcement ends, however it ends. The entry functions in this file are called by the client leg code, the host servers through the resumable module and the tests in client_dispatch_tests.rs.
