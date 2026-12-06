## What the file is for
Lines: 1-110
This file is the native program host of the Rust shell. Its opening doc comment says it wraps one RuntimeKernel from orbital_core together with the native ports a program asks for, and that every native consumer boots a program on it: the orb run command, the cli programs, the mcp server in program mode, the add-ons and the generated Rust app. In the crate it is the runtime module of the runtime package, and it sits beside sibling modules it reaches through super, such as error and store.

The top of the file declares two child modules with the path attribute, live_replay and trace, each pointing at a file next to this one. A module declared this way is private to runtime.rs, so the mailbox type for replaying live frames and the TraceJournal type are used here but not exported. The use trace::TraceJournal line brings the journal into scope, and a pub use re-exports the dispatch trace types TraceEffect, TraceEmit and TraceTransition from orbital_core so callers can name them through this module. A long list of use lines imports kernel types, completion ports, row query types and the parking_lot Mutex and RwLock. parking_lot locks are chosen over the standard ones because they do not poison, so a panic in one thread does not make later lock calls fail.

LIVE_BROADCAST_CAPACITY is a const of 4096. It sizes a tokio broadcast channel, which is a ring buffer: when a receiver falls behind, the oldest items are overwritten and the receiver is told it lagged, so a slow reader can never block a dispatch. The comment explains that a streamed lesson pushes thousands of items in seconds, so the buffer must hold a whole burst.

HostConfig is a plain struct with public fields: limits on entities and history, runtime_rows_in_kernel, an optional substrate port, an optional clock, optional anchors for the cwd, home and env grants, and an optional unconnected_session_expiry duration. It derives Clone and has a hand written Debug implementation. The hand written version exists because the clock field holds a closure style value that cannot be printed, so the impl prints the word pinned when one is set. Option is the language's way of saying a value may be absent, and map turns the inner value without unwrapping it.

SubstratePort is a tuple struct that wraps an Arc of a trait object, Arc<dyn SubstrateHandler>. A trait object is a pointer to any type that implements the trait, resolved through a vtable at run time, and the Arc makes it cheaply shareable across threads. It too has a manual Debug that prints only its name.

```mermaid
flowchart LR
A[HostConfig] --> B[SubstratePort]
A --> C[LIVE BROADCAST CAPACITY]
D[TraceJournal] --> E[trace module]
F[live replay] --> G[LiveMailboxes]
```

## SelfSubstrate and live streams
Lines: 111-313
SelfSubstrate is the host's own substrate handler. It holds a OnceLock of a Weak pointer to the Host and an optional inner handler. The Weak pointer matters: the Host owns the substrate through an Arc, so if the substrate held a strong Arc back, the two would keep each other alive forever. A Weak reference does not count toward ownership, and upgrade returns None once the Host is gone. The shared method upgrades it, using Option combinators.

The later method builds a deferred piece of work for a keyed op. It clones the substrate Arc, copies the op and arguments into owned values, and captures the asking thread's session and origin before returning a boxed closure. The closure is Box<dyn FnOnce>, a one shot callable that moves its captured values in. Moving the data in is what lets the work run later on a different thread while still entering the asker's session and origin through guard values that undo themselves when dropped.

The live_source method answers program/live. It reads options from the first argument, then picks one of three streams: a trace stream, a guest stream that polls guest_tick_pass and maps each kernel answer to a StreamPoll variant, or a client stream. StreamPoll is an enum with variants such as Item, Idle, Waiting, Ended and Failed, and a match turns each kernel outcome into one of them. Each stream source is a boxed closure that the pump calls repeatedly.

host_live_stream subscribes to the broadcast channel and returns a closure with a loop. It uses try_recv and matches on the error enum: Empty returns Waiting, Lagged logs an error and continues, Closed ends the stream. An item is passed on only when delivered_to says it should reach this connection, and a peer's row is delivered only when the identity bound to the session may read it. client_live_stream does the same from a numbered mailbox so a reopened stream can resume after a given frame id. live_item_value turns a LiveBroadcastItem into a Value, either a dispatch frame or an event frame.

The SubstrateHandler implementation for SelfSubstrate starts with run. It refuses a bare program/live, forwards every op other than program/dispatch, inputs, tick and resolve-rows to the inner host, and otherwise upgrades the Weak pointer. Errors are SubstrateFailure values carrying a message and a list of coded errors. For a dispatch it splits the address with rsplitn into trait name and event, calls dispatch_continuing, builds an EventResponse, broadcasts persisted emits, stamps hops and pushes the host-run dispatch to the asking tab.

```mermaid
sequenceDiagram
participant K as Kernel
participant S as SelfSubstrate
participant H as Host
K->>S: run program dispatch
S->>H: upgrade weak pointer
H-->>S: Host handle
S->>H: dispatch continuing
H-->>K: response value
```

## Hosting guests
Lines: 314-499
HostGuests implements the GuestHosting trait from orbital_core. Each time the kernel opens a guest program, the open method creates a fresh Host over an in-memory DriverAdapter, with the opener's program port only when the guest asked for program access. A guest therefore gets its own kernel, its own handles and its own live broadcast, as a served program would. A match on GuestIntegrations decides whether the guest keeps credentials or gets the holding_no_credentials variant, which replaces the secrets with an empty set and rebuilds the native host.

guest_anchors returns an Option of OsAnchors. With neither a working directory nor an env override it returns None, which means the host default stands. Otherwise it starts from the process anchors, resolves a leading tilde against the home directory using strip_prefix and a match on a tuple, and overlays the env pairs. The question mark free early return keeps the common case cheap.

read_program and lazy_program answer from the opener's program port. Both use a let else form to demand the port and return a typed failure otherwise. lazy_program builds small Value arguments with serde_json::json and calls the port's behavior/resolve op, then converts the answer with from_value, mapping any error into a named message.

GuestOf is a tuple struct holding the guest's Arc<Host> and a Mutex around a broadcast Receiver. Its Drop implementation calls close_all on the handles, so a closed guest closes its files and sockets and kills its children, which the comment says prevents a leftover browser or server process. Drop is Rust's destructor: it runs when the last owner lets go.

The GuestHost implementation exposes the guest's kernel, environment lookup, credential lookup, denial list, schema registration and mount. The step method runs an isolated step and, when a leg name is given, appends the outcomes to the open leg, using get_mut and an error string when no such leg exists. drive_by_lolo parks completions and turns on LoloTicks, so a .lolo kernel will run ticks and completions as steps. take_parked_runs sorts the held runs by the number in their run-N handles and builds a list of JSON-shaped Values for a lolo kernel to begin as legs.

```mermaid
classDiagram
GuestHosting <|-- HostGuests
GuestHost <|-- GuestOf
GuestOf --> Host : owns
HostGuests --> SubstratePort : holds
```

## Legs begun and finished
Lines: 500-800
The rest of the GuestHost implementation for GuestOf is about legs. A leg is one server-side run that a .lolo kernel steps by hand: begin_leg opens it, in_leg and step run committed steps inside it, settle_leg waits for follow-up work, and finish_leg closes it with the answer. The leg state lives in the Host as a map from leg name to OpenLeg.

begin_leg first handles a run handle in the options. If the run names a held tick it lists the rows the tick covers, collects the held states per trait and returns a description with kind tick. If the run names a parked completion it enters the parked scope, reads the held states and returns kind completion. Otherwise it calls the Host's own begin_leg and matches the LegStart enum: Answered returns the finished answer, Begun carries a boxed LegBegun. A nested match on LegRun then builds the run description for targeted, mount and discover legs. Errors use the LegFailure tuple of message, code and HTTP status, converted into SubstrateFailure by a small closure.

begin_plain and finish_plain are the plain dispatch twins. begin_plain collects the traits of the target orbitals through a chain of filter_map and flat_map iterator adapters, and finish_plain removes the leg and uses a match that puts it back if the leg is not plain, so a wrong call does not lose the leg.

in_leg and in_leg_run take a boxed one shot closure and run it inside the leg's scope and lineage. The scope values are guards: they are held in local variables and dropped in reverse order after the closure returns. settle_leg waits until the number of open calls in the lineage is no more than the parked ones, then hands the parked completions to the leg under new run handles.

finish_leg removes the leg and matches on its LegOf variant. A request leg calls the Host's finish_leg. A completion leg finishes the parked completion with the collected outcomes. A tick leg feeds the inbound waiters, broadcasts persisted emits and records the outcomes for the next tick pass. A plain leg is refused. abandon_leg handles failure: a completion gets a DispatchError, a tick is released so it comes due again. The remaining methods, dispatch, request, inbound, live_source, take_host_dispatches and tick_pass, bridge to the Host. take_host_dispatches drains the broadcast receiver without blocking using try_recv in a loop.

```mermaid
stateDiagram-v2
[*] --> Begun : begin leg
Begun --> Stepping : in leg
Stepping --> Settled : settle leg
Settled --> Finished : finish leg
Begun --> Abandoned : abandon leg
Finished --> [*]
```

## Config conversions and leg types
Lines: 801-900
The Default implementation for HostConfig fixes the numbers: ten thousand entities per collection, event history on, rows of runtime entities kept in the kernel, a history of one thousand and no substrate, clock, anchors or expiry. Default is the standard trait for a value a type can make without arguments.

The From<HostConfig> for KernelConfig implementation moves the shared fields into the kernel's config and fills the rest. It sets the environment to Server, and the comment explains that a Server kernel never delegates persist, fetch or call-service, so delegate, service_handler and substrate_handler are None here; the substrate handler is installed afterwards. Implementing From gives callers an automatic Into, which is how the constructor later writes config.clone().into().

LegFailure is a type alias for a tuple of String, a static str code and a u16 status. LegFlags is a small Copy struct of three booleans that say how a leg's answer is shaped: wire for the browser view, stream for stream items and framed for framed bytes. Deriving Copy makes it cheap to pass by value.

LegRun is an enum with four variants, Input, Targeted, Mount and Discover, each carrying exactly the data its dispatch needs. A Targeted leg may continue a delivered dispatch through optional DeliveryRecord and DispatchLog values. LegBegun is the struct a begun leg returns. It holds the orbital, request, entity id, payload, run, session, flags and an admitted RequestSession whose name starts with an underscore. The underscore tells the compiler the field is kept only for its Drop behavior: the session lives as long as the leg, and a scratch session's frames go when it drops. LegStart is an enum of Answered or a boxed LegBegun. Boxing the large variant keeps the enum small, since an enum is as big as its largest variant.

OpenLegScope is a private enum of guards for the three kinds of open leg. LegScope and OriginGuard are public structs whose fields are guards. OriginGuard stores a shared map slot, a thread id and the outer value it replaced.

```mermaid
flowchart LR
A[HostConfig] -->|From| B[KernelConfig]
C[LegRun] --> D[LegBegun]
D --> E[LegStart]
F[LegFlags] --> D
```

## Stream items, trace types and the broadcast helpers
Lines: 901-1145
OriginGuard's Drop implementation restores the outer origin: it takes the stored outer value with Option::take, inserts it back for the thread, or removes the thread's entry when there was none. This is the pattern of scope guards, where cleanup is tied to leaving a block and runs even on an early return.

stream_items builds the list a stream request answers: the items of each outcome in order, then a complete item carrying the response. TRACE_CAPACITY is 200, the most dispatches the in-memory trace keeps. TraceEntry and TraceAsk are public structs that derive Debug, Clone and Serialize, and a serde attribute renames the fields to camelCase for the wire. Derive macros generate trait implementations from the struct definition.

HostRan is a private struct with the lifetime parameter 'a. Its fields hold borrowed string slices and a borrowed Value, so a dispatch the host ran on its own can be described without cloning. A lifetime says how long a borrow stays valid, and the compiler checks that the struct never outlives the data it points to.

stamp_hops fills the transitions of a response from the outcomes. push_host_dispatch sends the asking tab a dispatch it can fold. It returns early with a let else when there is no client or no orbital, asks the kernel whether a completion should be pushed at all, shapes the response for the client and sends a LiveBroadcastItem::dispatched. live_send sends on the broadcast channel, ignoring the result because send errors only when no one listens, then wakes any streams waiting on it. broadcast_persisted fans persisted emits out the same way.

host_of builds a NativeHost for the kernel. It clones the live sender and the origin map into a closure called on_event that turns a call's on-message route into a live call message item. The NativeHost is built with a chain of with_ methods that install the substrate handler, a later-work factory and a stream factory. Each factory is an Arc of a closure that captures its own clone of the substrate, which is how closures carry state.

PersistenceEntitySource starts here. It wraps an Arc<dyn PersistenceAdapter> and will implement the kernel's EntitySource trait, so the kernel reads and writes rows through whichever store the host was given.

```mermaid
flowchart LR
A[Persistence adapter] --> B[Entity source]
B --> C[RuntimeKernel]
C --> D[host of]
D --> E[NativeHost]
```

## The Host struct and its helper types
Lines: 1146-1300
The EntitySource implementation for PersistenceEntitySource forwards almost every method to the adapter. The interesting method is write: it first tries write_where with an Update operation and matches the Option of Result of RowWriteOutcome. Some of Ok means the adapter handled it, Some of Err or a Failed outcome is an error, and None means the adapter has no conditional write, so the code falls back to update and then, if that fails, to create with the id inserted into the data. Nested Option and Result matches like this are the usual way Rust spells three answers: handled, failed, not supported. clear and count iterate the adapter's entity types, using unwrap_or and sum.

Host is the central struct. Its doc comment says it manages schema registration, state machine execution and effect handling by delegating to RuntimeKernel. Fields include the config, the kernel in an Arc, a host cell of Arc<RwLock<Arc<NativeHost>>> that is rebuilt whenever a program registers because egress and grants change, the secrets, the OS handles, a completion sink that orders a deferred completion after the dispatch that deferred it, the trace journal, a map from thread to origin tab, the persistence adapter, the live broadcast sender, the numbered mailboxes, the inbound waiters, a count of ticks in flight, the substrate, a tick clock, a start Instant, the completion tap, the open legs, a leg counter, the parked runs and the optional lolo ticks.

LoloTicks derives Default and holds the ticks a .lolo kernel has been handed. OpenLeg holds what a leg has begun, its outcomes, its lineage and the adopted completions. Its new constructor takes the lineage from a parked completion when the leg is one, using a match with a wildcard arm and unwrap_or_default. LegOf is an enum of Request, Completion, Plain and Tick.

feed_inbound_waiters uses retain on a locked vector: for each waiting hook delivery it either sends the late answer and drops the entry or records cascade failures and keeps it. InboundWaiters is a type alias for a long nested type, an Arc of a Mutex of a vector of tuples, which keeps signatures readable.

declare_persistence_capabilities tells the kernel what the adapter's push-down honours for each inline entity in a schema. It chains the main entity with the auxiliary ones, filters for the Inline variant with a let else and continue, and sets query and write capabilities. host_error maps KernelError variants onto HostError with a match, grouping several variants in one or-pattern with an at-binding.

```mermaid
classDiagram
Host --> RuntimeKernel : kernel
Host --> NativeHost : host cell
Host --> OpenLeg : legs
OpenLeg --> LegOf : begun
Host --> LoloTicks : lolo ticks
```

## Building a Host
Lines: 1301-1550
The impl Host block begins with three constructors. new takes a persistence adapter and a default config; with_config forwards; with_persistence takes an Arc<dyn PersistenceAdapter> chosen at run time. The generic ones use a where clause, T: PersistenceAdapter + 'static, which means any adapter type whose references do not borrow short lived data, so it can be stored in a long lived Arc and coerced to a trait object.

with_persistence is the assembly line. It wraps the adapter in a PersistenceEntitySource, creates the SelfSubstrate, converts the config into a KernelConfig, installs the substrate handler and builds the RuntimeKernel for the Server environment. It then marks the kernel stateful, installs HostGuests as the guest hosting, sets the session expiry and a memory settler closure. A broadcast channel of the fixed capacity is created, and a durable adapter gets credential rows wrapped in StoreCredentialRows, using bool::then to produce an Option. Credentials come from the anchors' env or the process env, and the secrets get a TLS form transport that reads the kernel's egress through a closure.

The OS handles are created with Default, the anchors replaced when given, and under a cfg feature attribute named gpu a GpuHost is installed; code behind cfg is only compiled when the feature is on. The native host is built by host_of and put in an RwLock.

The trace journal is created with a Weak pointer to a unit lifetime token, and three Weak clones of it are captured by the kernel's DispatchObserver: enabled, cost and completed, each a boxed closure that upgrades the Weak before use, so the kernel never keeps the journal alive. A cost meter is installed too.

```mermaid
flowchart LR
A[Adapter] --> B[Entity source]
B --> C[RuntimeKernel]
C --> D[Observer]
C --> E[Guest hosting]
D --> F[TraceJournal]
```

## Registering programs and ticking
Lines: 1551-1800
The with_persistence function continues in the earlier lines with the completion answerer and the completion done closure. The answerer upgrades a Weak to the host cell, reads the current native host, answers the request and records the ask in the trace. The done closure is large: it records completions in the tap, feeds the inbound waiters, builds an EventResponse, stamps emitted sources, seals outcomes under the client's session, broadcasts persisted and program-wide emits, stamps hops and pushes the dispatch to the asking tab. On error it logs a warning with tracing and records a failure for the waiters. The struct literal at the end of the constructor lists every field.

shared consumes self and returns an Arc, then sets the substrate's OnceLock with a Weak pointer. OnceLock allows a value to be set exactly once, which fits a back reference that cannot exist until the Arc does. subscribe_live and broadcast_live expose the channel. resolve_rows, enter_locale and registered_schema delegate to the kernel.

register_schema declares capabilities, names the kv store by the program's first locale, registers the schema with the kernel mapping the error into HostError::Internal, rebuilds the TickClock from the registered programs, bumps the trace version and rebuilds the native host under a write lock. monotonic_ms turns the elapsed time into milliseconds with try_from and unwrap_or, saturating at the maximum.

tick_pass_moving is the tick scheduler. It frees quiet sessions, asks the TickClock which ticks are due, adds deadline ticks and, when a .lolo kernel drives ticks, only holds them and returns nothing. Otherwise each due tick that runs on this host is dispatched, with an in-flight counter around it, and results are broadcast. tick_answer wraps a pass as a JSON answer. inputs_answer reads the trace or the declared inputs reflection. inbound_answer pulls three typed pieces out of an ask with a tuple pattern and a let else. request_answer is the native path: begin the leg, enter its scope, run it and finish it.

```mermaid
sequenceDiagram
participant C as Caller
participant H as Host
participant K as Kernel
C->>H: register schema
H->>K: register schema
H->>H: rebuild tick clock
H->>H: rebuild native host
H-->>C: Ok
```

## Beginning, running and finishing a leg
Lines: 1801-2050
The begin_leg method on Host is the front door of an events request. It builds small closures json, text and flag to read options, constructs the request with EventRequest::from_dispatch and returns a LegFailure with code INVALID_REQUEST and status 400 on a bad one. It asks the kernel for a refusal or a release before doing any work. It enters the request's origin, admits the request session, and returns early for a frames-since replay. Then it seeds carried state, finds the orbital detail and picks the LegRun: an input request is checked against the declared external inputs, an inbound-only event is refused, a mount runs prepare_mount, a targeted request names its trait, and anything else discovers handlers. The session guard is dropped explicitly with drop before the LegBegun is returned.

enter_leg and enter_open_leg return scope guards. tick_rows_listed asks the native host for the rows a tick covers through an IoRequest::ListRows and matches the IoAnswer enum. run_leg runs the begun leg natively with a match on the LegRun variant, mapping HostError into the leg failure with a closure. finish_leg builds the EventResponse for each variant, sealing outcomes or frames and echoing held states, then broadcasts persisted emits.

respond_leg shapes the answer by the three flags: it stamps hops and emitted sources, builds stream items when asked, applies the client view for wire, and for framed requests builds a head and body with the body inserted as bytes. resolve_rows_answer takes either a reference or a reference plus options, accepts only a clientId option, admits the session and resolves the row page under that session's identity. Its error type is a tuple of message and optional status.

The rest of this section holds small accessors: credentials, live_item_visible_to, and enter_origin, which records the tab a thread serves and returns an OriginGuard so the outer value is restored.

```mermaid
flowchart LR
A[begin leg] --> B[enter leg]
B --> C[run leg]
C --> D[finish leg]
D --> E[respond leg]
```

## Dispatching, inbound hooks and accessors
Lines: 2051-2383
The trace methods set_trace, set_trace_file, tracing, trace_file_path and trace flip an atomic flag, open a file for appending with OpenOptions, and clone the recorded entries. finish is the one place a started dispatch is driven to its end: it clones the native host, reads the current origin, opens a dispatch scope on the sink and defines an answer closure that records every ask. drive_concurrent runs the progress with that closure, and a match maps DispatchError to HostError. Progress is the kernel's resumable dispatch type: a dispatch can stop to ask the host for I/O and continue when it is answered.

declare_capabilities and set_lazy_source install a lazy orbital loader and a callback that gives later loaded orbitals the same persistence capabilities. process_event is the plain single-trait path.

deliver_inbound handles a hook delivery. It asks the kernel for the route, gets a credential, starts the inbound dispatch and finishes it. deliver_inbound_awaiting handles a caller that serves one request at a time. It registers a waiter, runs the dispatch, and if the handler did not answer in that dispatch it uses std::thread::scope to spawn a scoped thread that keeps running tick passes every sixteen milliseconds while the calling thread waits in await_inbound_answer. A scoped thread may borrow local data because the scope guarantees it ends before the function returns. An AtomicBool stops the helper.

dispatch, dispatch_continuing, dispatch_each and dispatch_mount are thin wrappers over kernel start functions followed by finish. discover_handlers, held_states and echo_held_states read state. The echo uses the entry API to insert a state only when none is there. ticks_wanted, open_calls, tap_completions, drain_completions, take_completions and cancel_open_calls manage keyed calls. The short getters, kernel, persistence, event_bus, stats, get_initial_state and reset_state, end the impl. A manual Debug for Host prints only the config and kernel. The cfg(test) module starts after it.

```mermaid
sequenceDiagram
participant R as Route
participant H as Host
participant K as Kernel
R->>H: deliver inbound
H->>K: inbound route
K-->>H: route
H->>K: start inbound
H->>H: finish
H-->>R: status and body
```

## The test module and its fixtures
Lines: 2384-2700
Everything from here to the end of the file is a test module, marked cfg(test) so it is compiled only for cargo test. It starts with use super::* so the tests see the private items of the module above, which is how a child module reaches its parent's private names.

reply_guest builds two programs from JSON with serde_json::json and parses them into OrbitalSchema. One is a hosted guest whose FINISH emits BOUND with a request id, the other an Opener that uses program/open and program/dispatch with a reply option. The function polls the opener's snapshot until it settles or a five second deadline passes. This is a typical style here: programs are written as JSON data, which is the .orb intermediate form, and the tests drive them through the Host.

expiring_guest and the two tests after it check that a guest frees a session with no stream once the opener's declared expiry passes, and keeps it when none was declared. Tests named with a control prefix check the opposite case, and edge tests check boundary input. guest_opened_with_env and its tests show that a guest reads the env it was opened with over the host's.

guest_with_a_detached_child spawns /bin/sleep detached under an exec grant, and the unix-only tests use cfg(unix) and kill -0 to prove the child is killed when the guest is dropped and alive while it is open. The reply tests check that a guest dispatch waiting on a reply is answered by a later emit that matches a request id, that a wrong id times out, and that a payload lacking the match field is refused.

live_options and poll_item are helpers: poll_item calls a stream source closure until it yields an item or two seconds pass. The live stream tests check that a viewer's stream carries only that viewer's items, that a stream reopened with since resumes after the last frame id without repeating it, and that a stream naming a guest never carries the opener's own items. The section ends at the sign_in helper and as_signed_in, which sign a session in with an unsigned emulator token.

```mermaid
flowchart LR
A[JSON program] --> B[register schema]
B --> C[dispatch]
C --> D[snapshot]
D --> E[assert]
```

## Basic registration and dispatch tests
Lines: 2701-3030
create_test_schema parses a JSON program with a User entity and a UserManagement trait whose states are browsing, registering and viewing. The SAVE transition has a guard built from validate/required operators and effects that persist a user and emit an event. This fixture is the same every time and is reused by the next tests.

test_runtime_creation, test_schema_registration, test_process_event, test_guard_blocks_transition and test_guard_allows_transition cover the basic circuit. A fresh Host has no traits; registering the schema adds one orbital and one trait; REGISTER moves browsing to registering; SAVE with an empty payload does not execute because the guard fails and the state stays; SAVE with email and name executes, moves to viewing and runs effects. The payload is built by hand from ValueMap and Value::Object, showing how the runtime's Value type is built. test_get_state reads the held state back.

an_orbital_detail_carries_the_entity_fields_and_none_of_its_rows checks that get_orbital describes the entity's fields but copies none of the authored rows, by formatting the detail with the Debug marker and asserting a marker string is absent. test_get_orbital checks the names.

dispatching_program and program_whose_go_runs build a program with an Agent trait that calls program/dispatch on a Notes trait whose ADD_NOTE is a declared input guarded on the user id. go_as and go_as_with_title run GO as a given viewer on a spawned thread and wait up to twenty seconds on a channel, so a nested dispatch that deadlocks fails the test instead of hanging it. The three tests that use them are marked ignore with a reason naming a gap code, meaning they are known to fail until an unkeyed nested program dispatch returns reply text; the ignore attribute carries that reason into the test report.

```mermaid
stateDiagram-v2
[*] --> browsing
browsing --> registering : REGISTER
registering --> viewing : SAVE with guard
registering --> browsing : CANCEL
```

## Live subscriptions and trace streams
Lines: 3031-3345
live_program defines a Watch trait whose OPEN effect is program/live with a key and an on-message route that appends each item's event name to an entity field, and whose STOP is cancel-call. The broadcast and feed helpers push a LiveBroadcastItem by hand and poll the entity until a condition holds or five seconds pass.

The first test opens a keyed subscription, broadcasts E1 and E2, expects them in order, then cancels and checks that E3 never arrives. control_an_unkeyed_live_subscribe_is_refused, a few lines later, checks that an unkeyed program/live fails with a message that tells the author to give it a key.

The trace tests use trace_source, which builds a stream source through the substrate with kind trace. The first one checks that the stream starts with a trace-attached frame carrying the program version, ignores dispatches for another seed entity, delivers 205 selected dispatches in order with increasing sequence numbers while the in-memory journal still keeps only TRACE_CAPACITY entries, and ends with a trace-disconnected frame for the wrong instance. Dropping the source must end its recording lease, which the test checks through trace.enabled.

StepMeter implements the CostMeter trait with an atomic counter, and the cost tests check that cost is added only for a subscriber that asked for it, that the journal itself holds no cost, that nothing is measured without a cost subscriber, and that a non-boolean cost option is refused by name. Further tests check that completions are traced as their own hops, that guard refusals and failed effects keep their status values, that a delayed host finish does not record a dispatch twice and keeps trait, orbital and fingerprint fields, and that the observed state after a cascade is the held state rather than the parent's destination. Selecting no traits disconnects the stream. The last test here shows that a host that is not shared names why it cannot dispatch.

```mermaid
sequenceDiagram
participant T as Test
participant S as Trace source
participant H as Host
T->>S: attach with traits
S-->>T: trace attached
T->>H: dispatch
H->>S: record entry
S-->>T: trace item
```

## Ticks, row resolution and hooks
Lines: 3346-3600
ticking_program_every builds a Pulse trait with two ticks, beat that runs in the background and screen that does not. The tests use noon, a fixed Calendar value, so schedules do not depend on the wall clock. a_tick_pass_runs_the_due_background_tick_and_never_a_client_mounted_one shows the first pass only captures the clock, a pass at four hundred milliseconds does nothing, and a pass at one thousand runs only the background tick, which persists one row. The test comparing the embedded server with the native host asserts that both select the same tick, and that a mounted client trait's screen tick fires only on the embedded server, since the native host tracks no mounts. Pause and resume of the embedded server are exercised too.

The ask helper converts JSON into Values and runs a substrate op, returning the JSON of the answer or the failure message. a_program_tick_runs_one_pass... shows program/tick answering the list of ticks that ran and refusing a stray argument.

owned_notes registers a Note entity with a read policy that compares the owner to the signed in user, and creates three rows. The long resolve-rows test checks that program/resolve-rows answers only the rows the asking session's identity may read: Alice gets two, Bob one, an unbound session none. It also checks malformed references, the clientId option, that clientId beats the asking thread's session, and that unknown options are refused. A malformed reference is the caller's 400 error with code INVALID_REQUEST.

hooked_program declares an inbound hook and a Hook trait that answers with a status and body. go_hook runs the delivery on a spawned thread with a twenty second timeout. The tests show that an inbound program dispatch delivers to the handler and answers status 201 and body pong, that an undeclared hook is answered 404, and, for the keyed version, that the delivery runs after the first step commits and its answer arrives as a later event, and that a handler that never answers becomes a 500 with inbound-unanswered.

```mermaid
flowchart LR
A[Pulse trait] --> B[beat tick]
A --> C[screen tick]
B --> D[runs in background]
C --> E[client only]
```

## Declared inputs and the request options
Lines: 3601-3830
The first tests here ask program/inputs: a trace ask returns the last steps this host traced, oldest first; an empty ask returns the declared inputs and readable entities; state and stats asks are refused because only the kernel answers those. desk and desk_with_a_client_listener are fixtures that register the dispatching program, the second with a client-dispatch Wall trait that listens to NOTED.

Two tests check ownership. dropping_the_host_frees_its_kernel_and_everything_the_kernel_holds takes a Weak pointer to the kernel, drops the host and asserts upgrade returns None, which proves the completion sink holds no strong reference cycle. The control keeps a strong clone and checks strong_count is one.

dispatch_request builds the three arguments of a program/dispatch call, address, payload and options, signs in a viewer when the options carry one, and returns either the JSON answer or the message with its errors. The tests then check one request option each: unmount releases the traits it names and dispatches nothing, and an unmount that names a target trait is refused; a framed request answers a head plus a framed body that unframe can split, with a control that an unframed request has no body; a wire request runs as its viewer and answers an EventResponse, while a viewer who fails the guard sees guardFailed; without the wire flag the host still answers the raw response and shapes nothing; the wire answer lists the transitions the host ran, the way the embedded host does, and a refused guard lists none; each emit is stamped with the orbital that emitted it so a client listener matches only its own orbital; an input request admits only a declared external input; an unknown orbital fails with ORBITAL_NOT_FOUND and 404 and an undeclared locale fails with LOCALE_NOT_DECLARED; carried circuit state outside a delegated leg is refused with client-circuit-state-refused.

```mermaid
flowchart LR
A[dispatch request] --> B[options]
B --> C[wire]
B --> D[framed]
B --> E[input]
B --> F[stream]
```

## Delegated legs, guests and lazy orbitals
Lines: 3831-4210
gate builds a Gate trait with a client dispatch mode whose NEXT arm is guarded on a count of two. The twin tests named for the execution semantics, EXEC-DIST-11 and the wildcard listen rule, check that a delegated leg replays from the carried state and row: a client that last saw open runs the step from open even though the host last saw busy. The control shows that a leg carrying no state runs from the held state.

Several tests check things a guest host hands its viewer. a_guest_host_hands_its_host_run_dispatches_and_pushed_emits_to_the_tick_feed sends a dispatched item and a call message into the live channel and checks that take_host_dispatches returns each exactly once, with kind dispatch and kind push. A keyed call-service to a service no provider answers must reach its failure route instead of waiting forever. A wire request from a client session to a trait mounted only on a boot page runs that trait's step.

OneLazy implements the LazySource trait with an atomic counter, which lets a test count how often the lazy file was read. The test shows the first request that names a lazy orbital loads it, a name no page declares stays not found and reads nothing.

desk_with_a_mount_listener adds a Seeder that listens to the route mount event, and the test shows a mount request that names its route announces mount before its seeds. shelf_program builds a program whose Seeder writes a card through a keyed self program/dispatch and whose Shelf lists the cards on INIT. chained_shelf_program makes the seeder sign in first through a Signer trait in a seed session, env_chained_shelf_program makes the sign-in wait on a keyed os/getenv, and page_seeder_shelf_program makes the seeder also a page trait. The tests assert that listed cards include the written one, citing the seed and mount execution rules. guest_open_answer_with opens such a program as a guest from an Opener and returns the answer as text.

```mermaid
sequenceDiagram
participant O as Opener
participant G as Guest
participant S as Seeder
O->>G: program open
G->>S: mount event
S->>G: keyed write
G-->>O: opened answer
```

## Split programs and the lolo twin helpers
Lines: 4211-4500
split_program has a client Face trait and a server Back trait that counts on STORE. leg_answers runs a list of leg options twice, either natively through request_answer or through the lolo path: begin_leg, then one committed step per trait the run names through in_leg and step, then finish_leg. The test a_lolo_leg_answers_the_same_wire_value_as_the_native_leg compares them with assert_eq. This pattern, run the same input on two paths and compare, is the main check that the .lolo kernel agrees with the native one, as the Execution Semantics spec requires.

completion_answers fires a completion on the sink by hand with a CallSite, then either lets the sink run it or holds it, hands it out on a tick pass and runs it as a lolo leg with begin_leg on a run handle. It returns the Back row, its state and the live items. row_ticking_program, stored_beats and tick_answers do the same for ticks: the due tick is held, handed out once and not held again while its leg is open, its rows are listed and one tick step runs per row before finish_leg.

The tests that follow check that a tick run by a lolo leg covers the rows the native run covers, for plain and keyed traits, that an empty runtime entity runs once on the singleton, and that an empty stored entity covers no row. chained_mount_answer begins the mount leg of the chained program, steps the seeder and, when asked, calls settle_leg in rounds so each reply is stepped inside the leg, asserting exactly two rounds. The paired tests show that a lolo mount leg that settles lists the card the native leg lists, and one that does not settle lists nothing.

```mermaid
flowchart LR
A[leg options] --> B[native request]
A --> C[lolo begin]
C --> D[steps]
D --> E[finish leg]
B --> F[compare]
E --> F
```

## Settling, abandoning and plain legs
Lines: 4501-4800
begun_tick_leg returns a lolo driven guest, its host and a begun tick leg handle, and edge_settling_a_leg_whose_steps_asked_nothing_answers_no_runs_at_once checks settle_leg returns an empty run list and errors for an unknown leg. a_held_run_not_yet_begun_is_offered_again_on_the_next_pass shows that take_parked_runs offers the same handles in the same order until a run is begun, and then no longer offers that one.

The abandon tests cover failure. An abandoned tick leg is held no longer, so the tick comes due again, stores nothing and reports no moves, matching a failed native tick. An abandoned lolo leg is closed: finishing or abandoning it again fails with no open leg. An abandoned completion leg runs nothing and is not handed out again. a_completion_run_by_a_lolo_leg_leaves_what_its_native_run_leaves compares the two paths.

plain_answers uses begin_plain and finish_plain with one committed step per target, and checks that the outcomes and the Back row match a plain dispatch. A test also checks that a hosted guest dispatch which names a row steps that row and that a plain leg carries the row name.

keeper_program holds a Keeper whose INIT writes words and whose READ asks when there are none. keeper_leg_emits runs INIT in the guest's program session and then a viewer's READ leg, natively and as a lolo kernel would, and the test asserts both see the words the boot wrote, so no ASKED event is emitted. keeper_through_the_operators does the same entirely through the .lolo operators: an Opener with kernel grants of spawn and step uses program/open with kernel lolo, kernel/commit to keep INIT, program/dispatch with lolo begin and finish, and then compares its answer to the native one. leg_steps_and_emits reduces an answer to a list of pairs. mount_keeper_program begins the next fixture.

```mermaid
stateDiagram-v2
[*] --> Held : tick due
Held --> Handed : take parked runs
Handed --> Leg : begin leg
Leg --> Done : finish leg
Leg --> Held : abandon leg
Done --> [*]
```

## Boot state seen from legs and mounts
Lines: 4801-5100
mount_keeper_program makes the Keeper hear the route mount event, so READ fires on every route mount. mount_keeper_steps_of builds an Opener that, for the lolo case, keeps BOOT with kernel/commit and then begins the mount leg, steps the Keeper's mount delivery and the Viewer's INIT in the leg and finishes it, and for the native case sends the mount in a single dispatch. It returns the list of trait and event pairs from the answer, and the test asserts the mount reaches the listener and does not emit ASKED, that is, the mount sees the boot's words.

page_heard_keeper_program has a boot Keeper that listens to PAGE from a page Viewer, plus an auxiliary entity. page_heard_keeper_state returns the Keeper's state after a mount leg, natively and as a lolo kernel steps it, and the test, which cites EXEC-DIST-9, requires the boot-only Keeper to step in the program session, so it still reads words and stays idle.

delivered_keeper_program has an Asker that asks, an Answerer that answers, and WORDS heard from the answer, so the words arrive only by a listener delivery. delivered_keeper_steps runs this natively, or as a lolo kernel does with kernel/commit steps that carry a delivery with an index and the emitter's name. The tests assert the route mount reaches the listener and the words are seen in both paths.

a_lolo_leg_naming_no_client_is_refused shows begin_leg needs a clientId, with a control that it begins with one, and finishing_a_leg_twice_is_refused shows the second finish fails. split_legs returns the two legs a browser kernel posts: a page mount and a STORE to the server trait. The part ends at the start of split_guest_answers, which opens the split program as a hosted guest.

```mermaid
flowchart LR
A[boot INIT] --> B[words written]
B --> C[mount leg]
C --> D[route mount event]
D --> E[READ sees words]
```

## Split guests, hooks and lazy pages
Lines: 5101-5400
split_guest_answers_hosted is the main harness of this region. It builds an Opener program whose OPENED handler runs a chain of program/dispatch, program/lazy or inbound effects, one per leg, and then runs it on a spawned thread, polls the Opener entity for the opened text and legs, and returns the open result, the leg answers and the failures. The open can take a program value or a path the host reads, and it runs under a host whose program port is optional. Programs are passed as serde_json values so the harness works for every variant.

split_served_answers runs each leg directly against a served host for comparison. The tests then use guest_anchors directly: an env pair is placed in the anchors, a null value unsets a variable, and with no cwd or env the host default is kept.

split_program_with_hook declares an inbound hook ping answered by Back with status 200 and body pong. The hook tests show that a hook posted into a hosted guest reaches its inbound route and answers status and body, that a guest with declared grants gets the same, and that an undeclared hook gets the kernel's not-found 404.

A split guest answers its client program and leaves the page mount to its viewer: the open carries a client program with the Face trait and a page list, and the rendered output does not include the page text. split_program_with_lazy_child adds a lazy page with an orbRef, and the tests show the open hands no lazy programs to the viewer, that the viewer loads one lazy page by its file, and that a file the guest does not carry is refused by name with a not-found error.

```mermaid
sequenceDiagram
participant V as Viewer
participant G as Split guest
participant H as Host port
V->>G: open split
G-->>V: client program
V->>G: lazy file
G->>H: resolve lazy
H-->>V: lazy program
```

## Program ports, lazy sources and viewer ticks
Lines: 5401-5700
ResolvesLate and ReadsSplit are test doubles that implement SubstrateHandler. ResolvesLate answers behavior/resolve for one named behavior and file and records every ask in a shared Mutex vector; ReadsSplit overrides resolved_program to answer one path. Each helper returns a SubstratePort plus the Arc of the recorded asks, so a test can assert what the host was asked and how often.

The tests check that a split guest naming a lazy source reads a lazy page from its host only when asked, that it asks nothing at open, that an unknown file is refused with not-found, that a host with no program port reports unsupported, and that a guest that is not split refuses a lazy ask as invalid. They also show a leg without the wire flag answers the whole response as a served request does, and that a guest which is not split mounts and paints its page itself and refuses wire legs. open_failure uses catch_unwind to turn a panic from the harness into a message. Path opens read the program once, a keyed open answers later, an unkeyed open answers in place, the program option must be true, false or declared, a bad path fails the open naming it, and giving both a program value and a path is refused with nothing read.

ticking_guest_program builds two orbitals with client traits that tick every twenty milliseconds, one on the shown page and one on another page, plus a silent tick every five milliseconds. guest_tick_items opens it, subscribes with program/live of kind guest, waits and collects the stringified rendered payloads. The test asserts several paints arrive, that paints carry the ticked count, that the other page's trait never ticks, that no empty item arrives, and that the count is paced by the painting tick.

open_file_reading_guest opens a guest with an anchored fs grant and reads a file under its working directory, which prepares the tests of the next region.

```mermaid
flowchart LR
A[Test double] --> B[SubstrateHandler]
B --> C[resolve lazy]
B --> D[read program]
C --> E[asked log]
D --> E
```

## Environment, store drivers and sign in
Lines: 5701-6000
guest_reading_env opens a guest that reads one env variable through os/getenv. The tests show a guest reads the value the open set for it, that a null entry reads as unset, and that an opener without the env grant is refused with a message that names the variable. guest_dispatch_emits and its held variant open a guest whose PRESENT asks os/getenv and whose answer emits BOUND, and check that a guest dispatch answers what its keyed completions emit. The held variant uses super::super::run::hold, a function of the sibling run module, and compares its result with RunEnd::Idle, to check that a keyed dispatch completes before a held run ends.

deferred_driver_write builds a program whose entity is bound to a store driver trait, so persist asks the driver. The driver replies from a deferred file read. It spawns the asking dispatch on a thread and waits ten seconds, returning an Option. The gap-coded tests show a reply that breaks the contract, an outcome that is no write outcome, a written row that misfits its entity, or a driver that answers a different key, all fail the persist on its failure route instead of waiting forever, and a reply that fits completes it.

guest_signed_in_access builds a gated guest with an authenticated page and a Signer trait that verifies an unsigned token with jws/verify and calls identity/sign-in. The variants pick how the sign-in runs: directly, after a keyed getenv, after a keyed file read on a live pass, against a store-bound identity row, or against a row the driver answers later. An Opener opens the guest, presents the token, ticks the guest's live pass in a loop, navigates to the authenticated route and records the access answer. Every variant must be admitted for user u1, which means the viewer was bound however the sign-in ran.

```mermaid
flowchart LR
A[Token] --> B[jws verify]
B --> C[identity sign in]
C --> D[viewer bound]
D --> E[authenticated page]
```

## Late emits, program ports and payload forms
Lines: 6001-6300
guest_late_emits opens a guest whose PRESENT either emits at once or reads a file under a key and emits later. The loop calls guest_tick_pass up to a hundred times and collects emitted events from each Painted answer. The test shows the BOUND emitted by a deferred completion reaches the opener on the guest's live pass, and the control shows what a dispatch already answered is not relayed again.

PortEcho is a handler that answers every op with a string. guest_program_port opens a guest whose ASK uses program/read, with the opener's kernel grant optionally including program and the open optionally asking for the port. The gap-coded test shows the three cases: held and asked answers through the opener's port, held but unasked leaves the guest with no program port, and asked without the grant makes program/open refuse and name the grant.

guest_said dispatches a SAY event with different argument shapes. A guest dispatch accepts its payload as a JSON text, accepts it as an object, and refuses text that is not a JSON object, with a message that names JSON object. The two tests on keyed completions come next: a guest dispatch answers what its keyed completions emit, and a held run waits for a keyed guest dispatch to complete.

guest_root_with_file creates a temporary directory containing data/x.txt and returns its canonical path. The tests that follow show that a live guest of an opener holding the guest declared grant keeps its declared grants under its own working directory and reads the file, that a mocked guest stays narrowed so the read fails, that a live guest without the grant stays narrowed, that a working directory the opener cannot reach refuses the open with does not hold, and that a mocked guest takes no cwd at all.

```mermaid
flowchart LR
A[Opener grants] --> B[spawn]
A --> C[declared]
A --> D[program]
B --> E[open guest]
C --> F[declared grants]
D --> G[program port]
```

## Credentials, denials and the store driver reads
Lines: 6301-6660
guest_environment opens a guest that declares env names and a net grant, then asks program/inputs with an environment option. The tests show that the answer lists each declared name masked with its set flag and last four characters and never a value, that asking for one declared name reveals its value, that a name the guest does not declare is refused, that an opener without the guest declared grant is refused, and that the grants the guest really holds are listed. guest_with_secrets_and_a_refused_read and guest_read build the same for credentials and denials: a listing carries no value, a name reveals its value only when declared, and a refused operation is listed with its message and count even when the program handled the failure. A quiet guest lists no denials.

deferred_store_driver and read_after_a_completion build programs where an entity is bound to a Rows driver orbital. In one the driver answers after a keyed os/read-file settles in a later dispatch, with or without a reply. In the other the read runs inside a completion's dispatch, as sign-in does after a bearer's key fetch. The tests show that a read in a completion's dispatch reaches the store driver on a served host and on a live guest, that a store ask parks until the driver replies from deferred work, and that a driver whose deferred work ends without a reply fails the ask with the message sent no reply. look_through_a_deferred_driver runs on a thread with a twenty second timeout so a parked dispatch that never ends fails.

a_guest_host_with_mocked_integrations_holds_no_credential_the_process_environment_names uses holding_no_credentials and SecretSource::secret_of, with a control that a live host reads PATH.

```mermaid
sequenceDiagram
participant D as Desk trait
participant H as Host
participant R as Rows driver
D->>H: fetch ticket
H->>R: row read ask
R-->>H: deferred reply
H-->>D: ticket
```

## Hosted guest ticks, client asks and mount seeds
Lines: 6661-6990
The hosted guest tick tests continue. embedded_ticking_guest_program has a page trait that embeds a Clock trait with a trait reference, and the test shows an embedded client trait ticks on the guest's clock. embedded_emitting_clock_guest_program makes the clock's tick emit and the page trait hear it and repaint, and clock_feeding_a_row_guest_program makes the clock emit WORK with a key to a keyed Line trait on a boot page, which the scheduler owns, and the row's DONE comes back to the page trait. The painted counts must only rise, which the test checks with windows(2) on the parsed numbers. paused_clock_guest_program guards the tick on a running field set by a RUN input, so the tests show the clock runs only after Clock.RUN is dispatched and never ticks when nothing started it.

guest_ask_returned opens a guest whose client Clock asks audio/clock at INIT, reads the ask text from the open's hostAsks list, and then returns an answer or a refusal with program/dispatch. The tests show the open lists the client ask with its route and the returned answer fires the success route with audio 5, while a refusal fires the failure route with kind unavailable.

The mount tests use guest_shelf_open_answer and mounted_cards. A hosted guest mounts its page after the deferred write its mount listener made, a guest with no listener lists nothing, a route mount runs its seeds after the deferred asks and a chain of dispatches its listener made, a route-less mount seeds nothing before listing, and a mount request with no route announces nothing. mounted_cards runs the request on a thread with a twenty second timeout, then reads the rows of the in-process answer. a_request_addresses_its_entity_and_runs_a_mount_batch checks entityId addressing, and a_nested_request... checks a nested request restores the asker's session and origin.

```mermaid
stateDiagram-v2
[*] --> Paused : clock guarded
Paused --> Running : RUN input
Running --> Painting : tick emits
Painting --> Running : page repaints
```

## Stream requests, deferred reads and pushes to a tab
Lines: 6991-7200
a_wire_stream_request_answers_its_items_in_execution_order registers a Board program whose PING renders and emits PONG, asks with stream true and checks that the item types are effect, event and complete in order, and that without stream no items appear. scratch_dir makes a unique temporary directory using a static AtomicU32 counter and the process id, and canonicalizes it.

deferred_reader builds a Reader program whose READ asks os/read-file with a key and whose READ_DONE emits SEEN. boot_upload_to_a_page_trait builds a more involved program: a page trait Panel forwards GO to a boot-only Bg, whose keyed read completion emits UPLOADED, which Panel hears and answers with SHOWN for a browser-run Viewer. The test citing G-ORBITAL-CORE-240 and EXEC-DIST-9 checks that the completion a tab asked for steps that tab's page trait and pushes that step to the tab, and the control shows no dispatch is pushed when no tab asked. items_of collects live items of one event for five seconds.

The deferred completion tests are the heart of the push design. A deferred read goes to the tab that deferred it as a dispatch item, with delivered_to true for that tab and false for another, carrying the state Files idle. The pushed item lists the hops the host ran, so a tab adopts an optimistic trait's state only from a step the host ran from the state it holds, EXEC-DIST-4. A completion's emits are not pushed to be run again, because SEEN already ran on the server, and a read with no requesting tab pushes to no one.

deferred_counter_reader builds a program with a counter and an array of fifty items and optionally rewrites the list in the completion, to test that delta frames carry only what changed.

```mermaid
sequenceDiagram
participant T as Tab
participant H as Host
participant S as Sink
T->>H: READ with client id
H-->>T: answer without SEEN
S->>H: completion
H-->>T: dispatch item
```

## Tool dispatches pushed to the asking tab
Lines: 7201-7580
tool_painter has an Agent trait whose GO calls program/dispatch on Panel.SHOW with a key, and a Panel whose SHOW is an input that sets text and renders it. tool_painter_asked_by sends GO with or without a client id and returns the host with a live receiver. The tests show a tool dispatch goes to the asking tab as a dispatch it folds, with the Panel's state shown and the painted text, that another tab does not get it, that with no asking tab no one gets it, and that the asker's own completion is still pushed once beside it.

tool_into_store_driver moves the Panel into a Rows driver orbital and binds the Desk entity to it. The test shows a store driver's dispatch is never pushed to the asking tab, while the asker's DONE still is, since a driver is an internal collaborator, not something a tab should fold.

tool_that_reads_later builds a three trait chain where the tool defers a read, the completion paints and dispatches again, and a third trait paints two hops later. The tests show that what a tool dispatch defers completes on the asking tab, and so does a tool dispatched from a completion; with no tab, nothing is pushed.

completion_row folds the pushed frame and returns the Files row, using frames_in, which replays the frame operations clear, del, put and set into a map with a match on the operation name. view_of asks a framesSince request to read what the host would answer a client that holds no frames. The two counter tests show that a completion which only writes a counter pushes a row without the held list, while one that rewrites the list pushes all fifty items.

topic_program, topic_dispatch, store_bound_program and store_event are the next fixtures. The store tests check that a served dispatch reads and creates a store-bound row through its driver, with fetch and persist effect results marked successful.

```mermaid
flowchart LR
A[Agent GO] --> B[Panel SHOW]
B --> C[dispatch item]
C --> D[asking tab]
B --> E[store driver]
E --> F[not pushed]
```

## Frames per tab, hand-offs and sessions
Lines: 7581-7990
keyed_store_look adds a Caller orbital whose GO calls program/dispatch with a key and wire true, and the test shows a keyed served dispatch reads a store-bound row through its driver and the wire answer carries the row as a put operation in its frames. The two topic tests show a tab's server trait frame is not overwritten by another tab's dispatch, with a control for one tab.

handoff_program has a Source that emits HANDOFF and PAINT, a server Sink that listens to HANDOFF, and a client Painter that listens to PAINT. The tests show a wire answer drops an emit that only server traits listen to, keeps the one a client trait listens to, and a request that is not for a browser keeps every emit. A pushed server trait completion drops its server-only emits and its payload.

card_program shows a runtime entity created by one dispatch is listed by the next, with a persistent control. session_program takes a shared flag for the entity, and the helpers session_dispatch, as_tab, seen_by, open_client_stream and view_of drive it. The tests show a session's frame is kept while its stream is open or never opened, that a request naming no client is its own scratch session and leaves nothing behind, that a request naming a client keeps its frame across requests, that a shared entity's frame is one per session across its bound traits, and that a mount seeds the frames of the session that mounted.

stepper_host has a trait with states a and b. The tests show a tab's trait state is not moved by another tab's transition, a held state echo names the requesting tab's state, a mount runs from the state of the session that mounts, and a scratch request leaves no trait state behind, checked through stats().active_instances. revive_host adds an INIT that sets the topic. The expiry and freeing tests show a session is freed when its stream drops and it is quiet, kept while a keyed subscription is pending and freed after it is cancelled, and a request to a freed session is refused with SESSION_ENDED and 409 and never rebuilt from defaults.

```mermaid
stateDiagram-v2
[*] --> Active : first request
Active --> Streaming : open stream
Streaming --> Quiet : stream dropped
Quiet --> Freed : no pending calls
Freed --> Active : mount with carried frame
```

## Reconnect, locale names and how the crate uses the file
Lines: 7991-8079
The last tests cover reconnects. a_reconnect_mount_carrying_the_frame_rebuilds_it_exactly drops a client stream, then mounts again carrying the trait state and row, and checks the frame is rebuilt exactly and the rebuilt session is not reset by INIT. A reconnect without a carried frame starts from INIT like a fresh tab. The twin of a gap fix covers a session that held no state, where a carried frame is the client's own step and INIT still runs over it, and the control shows a mount into a live session ignores a stale carried frame and runs INIT.

Two tests check the unaddressed instance. A row literally named singleton keeps its own state beside the unaddressed instance, and the unaddressed instance keeps its state across requests. locale_program builds a small program with an optional locales list. The last two tests check that a registered program names the host's kv store by the program's name and its first declared locale, that the first program's name stands when another registers, and that a program declaring no locale leaves kv unnamed. These reach the handles.kv field directly, which only the tests of this module can do because the field is private.

As for the rest of the crate, everything public in this file is the Host, HostConfig, SubstratePort, the leg types and trace types, plus the re-exported kernel summary types. The file imports HostError from its sibling error module and PersistenceAdapter and DriverAdapter from the store module, and one test calls hold and RunEnd from the run module, so the run module drives a Host to completion for the command runner. The doc comments name the other consumers: the orb run command, the cli programs, the mcp server, the add-ons and the generated Rust app. Their code lives elsewhere and is not shown in this file.

```mermaid
flowchart LR
A[error module] --> B[Host]
C[store module] --> B
D[run module] --> B
B --> E[orb run]
B --> F[generated app]
```
