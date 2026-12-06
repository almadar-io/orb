## What this file is for
Lines: 1-61

This file is the server role embedding. A Server environment RuntimeKernel is wrapped so that every read, write, service call and substrate operator it needs becomes an await that the host answers. A JavaScript host cannot block on a promise, so it starts a dispatch, answers the requests it is handed, in any order and all at once, and resumes. The continuation never leaves this module; only requests and answers cross the boundary.

The imports pull in the ticket queue, wire types, the resumable machinery such as DispatchContinuation, Progress and HostAnswered, and the kernel's session types. Some imports are gated by the std feature through cfg.

ServerProgress is a public enum with three variants: Done holding an EventResponse, Await holding a flight number and the pending requests, and Queued holding a ticket for a request that waits for the lane. The expect attribute for clippy::large_enum_variant gives a reason, saying the unboxed layout is the public API. A From impl for a reference to ServerProgress builds its wire form ServerProgressWire by matching each variant and cloning or mapping the fields.

## Server state types
Lines: 63-225

ServerResolve is the same idea for a row set resolve: Done with a RowPage, or Await. Its From impl produces ResolveProgressWire. Seed is a private struct that remembers what a dispatch began with, so its response can be built later: the trait, event, a tick flag, the row id, a mount flag and the rows a reviving mount carried. Flight holds a continuation, a seed, an optional SessionActive and an optional discovery. The type aliases Discovery and Admitted name two tuple types so signatures stay readable.

Waiting is an enum of work that arrived while a dispatch held the lane: Start with a boxed request, or Resume with the answers of a parked dispatch. Boxing the large request keeps the enum small. clock_of builds a Mutex around a TickClock.

EmbeddedServer is the main struct. It holds the kernel, a map from each orbital to its traits, the tick relay, the tick clock, the flights, the open session streams, the queue of waiting work, the resolves, a flight id counter, the stream of items of the last dispatch, optional os anchors under the std feature, and held GPU state. Each mutable field is wrapped in a Mutex from the base crate so methods can take a shared reference.

HeldGpuAsk and HeldGpuCompletion describe a gpu ask that the server holds for the host's installed answerer and the completion it later fires. held_completion is a pub(crate) function taking an FnOnce closure named hold, so the server and the client role can each store the payload their own way. It uses the question mark on Option to return None when there is no route. HeldGpu holds the asks, answers and payloads by ticket. OsAnchorsWire is a private struct, compiled only with std, that deserializes the host's anchors with deny_unknown_fields so a typo is an error.

```mermaid
classDiagram
EmbeddedServer --> Flight : flights
EmbeddedServer --> Waiting : queued
EmbeddedServer --> HeldGpu : held
Flight --> Seed : seed
```

## Constructors and configuration
Lines: 226-399

host_answered builds the row source and kernel config for a server whose host answers every ask: a HostAnswered value acts as the entity source, the service handler and the substrate handler, with trait object casts of one shared Arc. new calls with_lazy_source, which refuses an empty schema, runs a language preflight, records each orbital's trait names, builds the kernel, optionally sets a lazy source and registers the schema.

fork_session builds a server that holds this one's program with a fresh session, and fork_program builds a control program that reuses this app's entity policies but not its routes, sessions or grants. Their field lists repeat the same fresh state. The accessor kernel returns a reference. set_managed_program names the program whose credentials this server manages. set_capabilities_json parses JSON for query and write capabilities with parse_deep_json, a function from the base crate, and sets them per entity type. seed_rows writes rows into the kernel's own store after a type check.

## Ticks, mounts, row set resolves
Lines: 401-603

tick_pass runs one pass of the tick clock: it asks the clock which ticks are due, adds deadline ticks while not paused, filters by which this server runs, and groups the fired ticks by orbital in a BTreeMap, using let else to skip an unknown owner. declares_ticks, tick_pause, tick_resume and tick_paused expose the clock. Other short methods forward to the kernel for stateful mode, client mounts and releases.

relay_tick, set_tick_relay_interval and flush_tick_relay use the TickRelay. boot_mounts, contract_query, page_circuit, route_mounts, mount and remount forward to the kernel. get_state reads a held state. in_flight counts parked dispatches and resolves. abandon removes queued resumes, using retain and a matches! pattern with a guard, and removes the flight.

resolve_rows starts a row set resolve against the host answered store, with dispatch_error to convert errors to strings, and settle_resolve either returns the page or stores the continuation under a new flight id and returns Await. resume_resolve and the JSON versions resolve_rows_json and resume_resolve_json wrap these for hosts that pass text.

## Starting a dispatch
Lines: 605-857

start is the entry for a request. It first swaps a held payload ticket for the real payload, then checks refusals and release requests, records the client's mount, and admits the request into its session. If a dispatch holds the lane or older requests still wait, the request is pushed on the TicketQueue as Waiting::Start and answered Queued, following EXEC-CONC-2. Otherwise the lock is released with drop and start_now runs it.

record_mount updates the client's mount ledger from a mount batch or a lifecycle event. admit asks the kernel for a RequestSession, an enum matched into an optional active session and a set of restored traits. next pops the oldest queued item once the lane is free and either starts it or resumes it. open_session_stream and close_session_stream keep a session alive while a live stream is open. holds_lane and lane_held check whether any flight has a turn. next_id hands out increasing numbers behind a lock.

start_now is the dispatch router. It clears the last stream, finds the orbital's traits, loading a lazy orbital if needed, enters the client's session and locale as guard values held in underscore named variables, answers a frames-since request, and then picks the path: a run tick request, a mount batch, a route-only mount, an untargeted request with declared traits or discovered handlers, or a targeted request. Each path ends in settle with a Seed.

```mermaid
flowchart LR
A[start] --> B{lane held}
B -->|yes| C[Queued ticket]
B -->|no| D[start_now]
D --> E[settle]
```

## Declared starts, ticks and resuming
Lines: 859-1009

payload_rejection runs the kernel's payload check across targets and wraps a failure as an error response. start_declared runs every trait named in a request's traits list from its carried state, and an empty list is an inert rejection. start_tick answers a runTick request, returning an empty discovery response for an unknown tick and a success for a tick that does not run here.

resume takes a flight and answers. If the flight does not hold the lane and the lane is held or work waits, the answers are queued as Waiting::Resume, so a parked dispatch resumes only in its turn (EXEC-CONC-1). resume_now removes the flight with a destructuring let, enters its session, resumes the continuation through the kernel and settles again. resume_wire converts wire replies and swaps a GpuHeld answer for the held outcome, using a match and unwrap_or_else.

## TLS, OS grants and live items
Lines: 1011-1105

tls_complete_json finishes a TLS operation the kernel parked on a deferred raw ask, with the host's Settled outcome parsed from text. Two cfg attributes pick a real implementation when the wire-drivers feature is on and a stub that returns None otherwise. This is how one source file serves different builds.

os_grants returns the program's grants with anchored entries resolved under the host's anchors on std builds, and as declared otherwise, through two functions of the same name with opposite cfg attributes. set_os_anchors_json parses OsAnchorsWire, stores the anchors and returns the entries that grant nothing. os_resolve_args_json resolves anchored arguments for one operation. egress_allows, os_allows_json and os_grants_for are the checks a host makes. live_item_delivered parses a live item, enters the client's session and asks the item's delivered_to method, with a closure that checks the identity's read policy. dispatch_stream_json returns the items of the last settled dispatch.

## JSON wrappers, held GPU and settle
Lines: 1107-1276

start_json, next_json and resume_json are the text versions of start, next and resume, each parsing with parse_deep_json and writing with to_js_readable_json. held_wire replaces every gpu ask in an Await with a ticket when the host installed a GPU answerer, using core::mem::replace to swap a request out of a mutable reference and then store the original ask in the held map, so the bytes never cross the host boundary. hold_gpu, take_gpu_ask, hold_gpu_answer, drop_held_payload and gpu_completion complete the GPU path through held_completion.

echo_held_states fills the whole orbital's held states into a response. settle matches a Progress value. Done builds the response from discovery, a tick or a normal seed, adds hops, stamps emit sources, computes the frame writes and seals them, echoes held states, and records the stream items after redaction. Await stores the continuation as a new Flight under a new id. That is the single point where a dispatch either finishes or parks.

## Free functions
Lines: 1278-1364

dispatch_error turns a DispatchError into text, matching the trait-not-found case on its own. os_deferring_ops_json and os_stream_ops_json list operations from OsOp::ALL that defer completion or stream, as JSON arrays of names. os_completion_event_json, call_completion_event_json and substrate_completion_event_json compute which event a deferred keyed call fires on its call site, given the host's outcome. CallOutcomeWire is an untagged enum, so serde tries Cancelled, Failed and Answered by shape, and the code refuses a cancelled flag of false. EventFired is a small Serialize struct. os_glob_matches, compiled only with std, checks a glob with a read matcher, and tab_url_matches applies a Chrome match pattern to a URL.

## Tests and how the crate uses it
Lines: 1366-1640

program_context_tests builds small programs from JSON, and checks that start_json parses payloads nested past 128 levels and refuses past 8192 with a typed message. A control test proves fork_program checks app policies, through an access-check effect that allows only the owner, without inheriting the parent's routes, grants or egress. Another proves collisions in schema, orbital, trait, entity or collection names are refused without changing the parent, and a plain fork keeps the program but resets the session.

os_anchor_tests checks that stream operations are the kernel's streams, that anchors resolve the env port grant and the cwd glob grant, that without anchors an anchored grant grants nothing, and that an unset env anchor is reported.

The rest of the crate and the host bindings, such as orbital-ffi and the WASM package, defined elsewhere, drive an EmbeddedServer by calling these methods, mostly the JSON ones, and answer the requests it hands back.
