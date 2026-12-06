## What this file is for
Lines: 1-61

This is the root of the embed module, the one embedding of the client role kernel that every host drives: the C ABI and JNI in orbital-ffi, the WASM package and the Rust renderers. The module comment says a host marshals arguments in and the wire types out, and every decision, such as leg routing, merged responses, the tick clock's frame and repaints, is made here and not in the host.

The top declares the submodules. eval_wire, memory, server and wire are public; client_gpu, fold_order and tick_relay are private; ticket_queue is pub(crate). The pub use lines then lift chosen names to this level: the contract query function, FoldProgress and FoldedNext from fold_order, and a list of names from server such as EmbeddedServer, HeldGpuAsk and ServerProgress. One re-export is gated by the std feature through cfg. A long block of imports follows, from the config, effects, kernel, tick clock and base crates.

FrameParts is a generic struct over a type D, holding one host frame before it gets a wire form: the fired ticks, the response, the dispatches as pairs of name and D, the browser legs, a count of dropped server effects and the errors. The type parameter lets the caller choose what each emit cascade is.

```mermaid
flowchart LR
A[embed] --> B[wire]
A --> C[server]
A --> D[fold_order]
A --> E[client_gpu]
A --> F[3 more modules]
```

## Helper functions
Lines: 62-201

with_awaiting_init matches on the payload Value: an object gets a key inserted, null becomes an object with just that key, and any other value is returned as is. The pattern with a binding named other keeps the value without a copy.

batch_steps walks the outcomes, keeping executed ones with filter, and maps each to a BatchStep: the trait, event, the emitter and delivered event read from the delivery record in the entry, the events its effects emitted found with filter_map over a match on Effect::Emit, and whether any effect outcome was Delegated, found with any and the matches! macro.

MountPlan is a pub(crate) struct of the legs, stateful legs and hops a mount batch posts. posts_nothing decides whether a mount seed hands the host nothing. is_unreachable_hop and delivered_through_browser decide whether a hop is something the host's replay of the mount cannot reach. The second is generic over S with the bound core::borrow::Borrow of BatchStep, so it takes both a slice of owned steps and a slice of references. It has a nested function walk that recurses with a memo slice of Option of bool, caching answers so each step is judged once. The walk follows who emitted the event that delivered a step, back to a seed or to a trait that a browser runs.

FoldBase is a type alias for ValueMap. mount_leg_request builds one mount leg's EventRequest from the seeds, the carried legs and a payload source, merging trait addressing without duplicates using any, and map entries with or_insert_with. It ends with struct update syntax and Default.

## The EmbeddedKernel and its constructor
Lines: 203-293

EmbeddedKernel is a client environment kernel with its entity cache, trait index, client id and tick clock. Its fields are an Arc of RuntimeKernel, an Arc of InMemoryEntityCache, Mutex wrapped state for the trait owners, tick clock, mounted set, entered traits, mount key and departed page, an AtomicBool for whether frames carry effect results, the FoldOrder from the sibling file, and the ClientGpu. Arc is a shared reference counted pointer, and the Mutex gives interior mutability behind a shared reference, so every method takes self by shared reference.

parse_theme_mode maps light and dark to the ThemeMode enum, with an error string otherwise. new takes an OrbitalSchema and anything convertible into a String through impl Into. It refuses an empty schema with EntryError::NoOrbitals, runs a language preflight, builds a KernelConfig with the Client environment and a ServerLegCollector as delegate, creates the RuntimeKernel, registers the schema, builds the trait index and installs the ClientGpu as the direct OS answerer through a trait object cast. It ends by calling mounted_at_load, which mounts the traits the program's dispatchKernel lists by dispatching their INIT lifecycle events.

## Accessors and building a dispatch wire
Lines: 295-402

Thin methods follow: seed_cached_identity and session_identity_frame forward to the kernel, and kernel, entities, trait_owners and client_id are accessors. trait_owners clones the Arc inside the lock, so callers hold a snapshot. owning_orbital finds the orbital that declares a trait or returns an error for an unknown or ambiguous one. register_lazy loads a lazy page's program, returning early when all its orbitals are already registered, and extends the trait index and tick clock.

dispatch_wire builds the wire with unflown_wire and then opens a flight only when a leg is owed, using then and a closure. unflown_wire sorts the already delivered pairs, attaches the hops to the response, picks fold seeded traits for client-only mode, and converts the stateful leg and server legs by finding each target's owning orbital. The transpose call turns an Option of Result into a Result of Option, so the question mark can handle it. The collect into Result of Vec stops at the first error.

## Dispatch, GPU holding and mount dispatch
Lines: 404-563

dispatch resolves the orbital, calls the kernel's dispatch_with_server_leg with the client id and turns the result into a DispatchWire. The GPU methods hold_gpu, take_gpu_ask, gpu_completion, dispatch_held and drop_held_payload forward to the ClientGpu held in the struct. dispatch_held takes the held payload once and fails with a message if no payload is held under the ticket.

boot_mounts, page_circuit, contract_query and route_mounts forward to the kernel. dispatch_mount calls dispatch_route_mount, which calls dispatch_route_mount_crumbed. These three methods are layered convenience overloads, each adding one optional argument. The last one announces a route if given, dispatches each seed in order, stops at the first failure and records it in a MountFailure, then plans the legs. A destructuring let pulls the three plan fields out of a MountPlan.

```mermaid
sequenceDiagram
Host->>EmbeddedKernel: dispatch_mount
EmbeddedKernel->>RuntimeKernel: dispatch each seed
RuntimeKernel-->>EmbeddedKernel: ClientDispatch
EmbeddedKernel->>EmbeddedKernel: plan_mount
EmbeddedKernel-->>Host: MountWire
```

## Planning mount legs and hops
Lines: 565-852

plan_mount builds the mount legs for a stateless host and a stateful host, stamps the route and crumb on the first leg of each, adds a route-only leg when a server trait listens for the route's $MOUNT but no seed posts, and collects the hops. plan_dispatched_mount does the same for a host that ran the seeds itself. announce runs the browser's own $MOUNT for a route and records the browser-run traits that listened as fold seeded. mount_hops uses an impl IntoIterator argument with a lifetime w, so the returned references live as long as the input wires. route_only_leg builds a leg with no seeds.

mount_legs is the long function. It finds which seeds post nothing and which are client-only, walks the steps with chain_needs_server and delivered_through_browser to decide which held emitters must be replayed with the mount, groups the posting seeds by orbital, and for each group builds a MountLegWire. Within it, stateful hosts also carry the rows of shared frames, and a seed the browser ran that posted nothing still passes the row its lifecycle step wrote. The payload is finished with with_awaiting_init. Comments in the source cite EXEC-DIST-2, EXEC-DIST-10 and EXEC-SEED-2 for the rules.

## Folding a server response
Lines: 854-982

apply_server_response folds a response for a host that posts and folds synchronously, then ends every flight with end_all. apply_peer_emit does the same for another client's emit. reseed_leg builds the mount a reconnecting client posts, carrying the state and frame it holds for each seeded trait. stateful_leg strips carried state, keeping only shared frame rows. fold_base builds the rows a posted leg is folded against.

apply_server_response_since is the main fold. It builds a map by frame from the base, finds stale host paints, keeps the others, applies the response through the kernel's apply_server_response_with, merges the outcomes into one response, seals the frames, and combines the painted delta with the cascade's. A returned field equal to what the leg carried is the host echoing the client, so only changes are folded.

## Applied wire, flights and restore
Lines: 984-1115

applied_wire adds rerenders, transition hops and the follow-on legs the fold owes, and returns an AppliedWire with the applied pairs from each outcome's new state. deliver_emit_to_listeners and deliver_origin_emit are public wrappers over the private deliver_emit, which admits work to the FoldOrder. admit returns a nested Result, and the match on it gives Applied when the work is ready now and Queued with a ticket when it waits. fold_ready matches the Work enum: an Answer is folded with apply_server_response_since, and an Emit is delivered to listeners and sealed.

open_flight, fold_in_order, next_fold and end_flight expose the flight order to hosts: a host calls next_fold after each flight ends until it returns None. frames_since asks the kernel for what a painter at an older version is missing. restore rolls a trait instance back to a snapshot and returns the repaint response, using the FrameWrite enum.

## Ticks and the frame
Lines: 1117-1331

tick runs one named tick and returns a response. frame takes a monotonic time and runs every due tick at most once, wrapping each emit cascade as a DispatchWire. frame_client keeps the cascades as ClientDispatch values for the native client kernel. Both call the private frame_with, which is generic over a wrapper type D and takes two closures, one FnMut to wrap a dispatch and one Fn to reach the response inside a D.

frame_with first takes the locks, collects due ticks and deadline ticks among the mounted traits, and returns None when nothing is due. For each due tick it dispatches, records the legs, seals the own writes only when an emit cascade is about to read them, collects emit cascades, and absorbs their frame deltas in order through a closure called absorb, so no old absolute value is written after a cascade. A final repaint pass supersedes stale dispatch renders using drop_renders_of, the states are trimmed to the traits a tick moved, and the effect results are removed unless the host asked for them. frame_pause and frame_resume stop and restart the clock, and dispatch_mode and host_dispatch_mode read the kernel's mode for a trait.

```mermaid
stateDiagram-v2
[*] --> Due : clock reports ticks
Due --> Dispatched : dispatch_tick_own
Dispatched --> Sealed : emit cascade reads writes
Sealed --> Folded : absorb deltas
Folded --> [*] : FrameParts
```

## Configuration, seeding and the page mount
Lines: 1333-1568

trait_config, tick_count, get_state and snapshot read from the kernel. snapshot builds a SnapshotWire: it lists every unambiguous trait state, reports names that more than one orbital declares as ambiguous, and adds the resolved theme with its canvas theme and motion. Several setters forward flags to the kernel: theme mode, viewer locale, host fans out, record entity after, hop effects, and the frame effect results flag, which uses an atomic store with relaxed ordering. resolve_rows resolves a row set reference, and seed puts rows in the entity cache after a type check.

The last block manages which page's traits are mounted. remount declares a new mount, taking the entered map with std::mem::take and releasing the traits that are gone. enter takes a route, a mount key and the traits. A new key means a fresh mount. A key re-entered just after leave is the same mount continuing, so seeds do not run twice. It works out which traits are entering and leaving, and answers with an Entered holding the seeds and the Left legs. leave and leave_mount close the page, and release_legs groups leaving traits into one leg per orbital using unmount_leg, which builds an UNMOUNT_EVENT request. mount adds traits and unmount removes them.

The host bindings in orbital-ffi, the WASM package and the Rust renderers, all defined outside this file, call these methods. The wire module defines the shapes returned, and the server and fold_order modules supply the held ask types and the flight order.
