## What this file is for
Lines: 1-71

This file implements guest sessions, rule EXEC-CONC-7. The operation program/open runs a program value as a guest kernel that the opening kernel keeps, with its own rows. program/dispatch and program/inputs reach it by its handle, and program/close ends it. A guest is a server role kernel over an in memory entity source. When opened with grants, its asks are answered by a host holding only those grants. The call's key decides the lane: an unkeyed dispatch runs in the asking dispatch, and a keyed one runs on the guest's own lane and answers as a completion event.

The imports show where the pieces live: the guest hosting traits, lazy program loading, the config and response types, and many items from orbital_core_base. guest_option reads the guest handle from the options record of three operations with a match on the operation name, returning Option of a borrowed Value with an explicit lifetime a.

GuestSession is the public struct for one open guest. It derives Clone and holds an Arc of the guest RuntimeKernel, an optional in memory source, an optional host as a trait object, optional grants, the opener's session, a split flag, lazy programs, arenas handed over, a route record behind RwLock, atomic and mutex guarded tick state, and log tags. Arc makes cloning a session cheap, and the interior locks let many holders update the shared parts.

```mermaid
classDiagram
GuestSession --> RuntimeKernel : kernel
GuestSession --> GuestHost : host
GuestSession --> GuestLazy : lazy
GuestSession --> GuestRoute : route
GuestSession --> OsGrants : grants
```

## Ticking an unwatched guest
Lines: 72-157

Two constants set how often a hosted split guest is ticked while no viewer streams it, and how long after a viewer's last tick the host leaves ticking to the viewer. guest_ticks_now_ms keeps one monotonic clock using a function local static OnceLock holding an Instant, initialized on first use.

tick_while_unwatched spawns a named thread with std::thread::Builder. The thread's closure loops: it sleeps, upgrades a Weak pointer to the guests map and exits when the map or the guest is gone, skips the pass if a viewer ticked lately, and runs host.tick_pass inside catch_unwind with AssertUnwindSafe so a panic is logged and the loop goes on. A spawn error is logged instead of unwrapped. parse_open_program reads a program value, with optional lazyPrograms or a lazySource behavior name, but not both, and builds the OrbitalSchema directly from the Value with from_value, which a comment says avoids a JSON copy about ten times larger.

## Preparing a guest program
Lines: 159-299

GuestRoute records mounted and embedded traits so a later route mounts only what is new. GuestPrepare says how a guest's programs are made ready: mocked stores, grants, and withheld kinds. GuestWithhold is a small Copy enum with Listen and SelfSignal. withhold_grants removes the listen kind from net grants and the self-signal kind from sys grants using retain on vectors.

GuestPrepare::apply unbinds stores for a mock guest, applies grants and then withholds. apply_grants matches a tuple of the keep_declared flag and the opener's held grants: with declared it unions what was passed with the guest's own, or narrows the program's grants to the opener's, otherwise the guest holds exactly what it was passed. LazyFrom is an enum with None, Carried, and Behavior variants. GuestLazy::program reads a lazy program once, caching it in a Mutex guarded map, and prepares it like the main program. GuestLazySource implements the LazySource trait on top of it.

## Client programs, failures and run_session
Lines: 301-470

client_program_of takes the part of a program a split guest's viewer runs. with_client_kernel adds the orbitals of a client kernel program into the client program, refusing a trait or type name that is already taken and joining app level grants. It works over Value trees with iterator chains of flat_map and filter_map.

failure and guest_refusal build AgentPortFailure values. run_session is the host side of a guest dispatch: it serves a leg if one is given, registers a reply waiter before dispatch so a reply from its own cascade is not missed, runs each target through the host or through start_dispatch and drive_concurrent, waits for a reply with a timeout, and builds the answer through guest_answer, adding the reply when it came.

```mermaid
sequenceDiagram
participant O as Opener
participant S as run_session
participant G as Guest kernel
O->>S: targets event payload
S->>G: dispatch each target
G->>S: outcomes
S->>O: guest answer
```

## Parsing options and serving legs
Lines: 472-710

guest_row and guest_reply read options of a program/dispatch: the keyed row, and a reply record of events, match and timeoutMs, each checked with match arms that return a descriptive failure. A reply may only be awaited on a keyed call, since an unkeyed call would hold its caller's dispatch. seed_guest_rows writes rows into the guest's store after checking each against its entity declaration and requiring a string id.

LocalGuestEnv implements the DirectOs trait for a guest with no host: os getenv reads the env it was opened with and os environ lists names, and every other ask returns None. serve_leg answers a split guest's server leg through its host, handling inbound hooks first and then matching the lolo word begin, finish, abandon or settle, with abandon_leg as a small helper.

## Building the answer
Lines: 712-955

painter_orbitals maps each painting trait to its orbital. paints_of builds the rendered list and the navigations from a response's client effects with filter_map and a match on the ClientEffect enum, using a local closure record. guest_answer assembles the whole answer record: states, rendered, emitted, outcomes with owner and crossing flags and optional cost, navigations, hostAsks, guest, page, route, rejections and access, adding the optional parts with push. unbind_stores clears store references of a mocked guest's schema and entities. view_page releases and re-mounts the guest viewer client so the ledger holds exactly the page's traits.

```mermaid
flowchart LR
A[Outcomes] --> B[EventResponse]
B --> C[paints_of]
B --> D[emitted]
C --> E[guest_answer]
D --> E
```

## Routing and opening
Lines: 957-1106

GuestTicks is a public enum with Painted, Idle and Closed. RoutedPage and routed_mounts resolve a route through page_circuit and hide the route when access is denied. mount_seeds mounts seeds as the route mount, through the host or the guest's own dispatch_route_mount. In an impl block of RuntimeKernel, guest looks a session up by handle and clones it, may_spawn_guest checks that the calling orbital holds the kernel spawn grant, and copy_into rebuilds data for the guest by recursion, handing over only shared arenas and refusing sealed values and lambdas. stamp_guest lends a guest the asking step's clock.

## open_guest: reading the options
Lines: 1108-1363

open_guest is the long implementation of program/open. Its first half is a chain of let bindings that each read one option from the options record with a match over None, Null and the accepted Value shapes, returning a guest_refusal with a message for anything else: path, program, split, mount, log, drawSeed, kernel, clientKernel, seed, local, grants, arenas, declared, withhold, integrations, cwd and env. A local guest runs in this kernel with no host so it refuses options that need one. When grants are asked, covers checks that the opener holds everything the guest asks for, including the cwd path, and the errors list what is missing.

## open_guest: building the guest
Lines: 1364-1629

After handing over arenas and checking environment grants, open_guest defines a closure finish with move semantics that takes the schema, carried lazy programs and lazy behavior. It decides whether the guest gets the program port, opens a host when hosting exists, drives by lolo if asked, prepares the program, and builds the lazy loader. It then uses the host's kernel or builds a new RuntimeKernel for the Server environment over an InMemoryEntityCache.

It sets log tags and draw seed, builds the client program for a split guest, registers the schema, seeds rows and arenas, finds the boot mounts and the routed page, mounts them, builds a handle named guest followed by a counter from an AtomicU64, stores the GuestSession in the shared map, starts the unwatched ticker for a split hosted guest, and builds the answer, adding client, browserRuns or seeds when needed.

```mermaid
flowchart LR
A[Options] --> B[Grant checks]
B --> C[Host or kernel]
C --> D[Register program]
D --> E[Mount page]
E --> F[Answer with handle]
```

## open_guest: path programs, lazy pages and navigation
Lines: 1630-1837

At the end of open_guest, a program given as a value runs finish directly, while one given by path is read on the host's worker: it builds a GuestOpenWork from a boxed closure and hands it to self.io.guest_open, so the open can park like any host ask. lazy_guest_page returns the client program of a lazy page for a split guest's viewer. navigate_guest loads the lazy page a route names, seeds rows, optionally remounts traits by resetting each to its initial state with restore_trait, mounts only traits not yet mounted, views the page and answers as open does. A denied access verdict answers early without mounting.

## Ticking, closing and dispatching
Lines: 1839-2001

guest_tick_pass is polled by the host's stream: it marks a viewer tick, closes if the opener's session ended, runs the host's tick_pass, collects dispatches and parked runs, repaints stale renders, and returns Painted, Idle or Closed. close_guest removes the session and calls settle_memory. dispatch_guest handles several forms: an ask answer, an inbound hook, a lolo leg, and an address string split on dots into targets and an event; a bare event goes to every trait whose current state handles it.

## Plain legs, asks and running in a guest
Lines: 2003-2179

plain_leg opens and finishes a plain dispatch as a leg for a lolo kernel. answer_guest_ask returns a host's answer to a client ask the guest made, with exactly one of answer or refuse, and routes it to the trait that asked. run_in_guest dispatches on the lane the call's key decides: keyed or granted calls go through self.io.guest as a host ask, a leg is served, and otherwise each target is dispatched in place, with optional cost measuring through a scope guard created by then on a bool.

## Ticks, inputs and credentials
Lines: 2181-2432

tick_guest runs one tick pass of a guest with no host on the asking step's clock, listing the rows each firing covers and running start_dispatch_tick, failing if a tick asks a host. traits_handling lists traits whose state handles an event. mounted_of_guest and program_of_guest answer program/self. inputs_of_guest builds the guest's input reflection and optionally adds environment, credentials and denials. declared_reader checks the opener holds the declared grant and the guest has a host. with_guest_credentials walks inline trait definitions to find declared credentials and returns them masked or by name.

## Denials, environment and helpers
Lines: 2434-2549

with_guest_denials merges the guest's denial entries with the host's deferred ones. with_guest_environment returns declared environment variables masked or the value of one named, plus the guest's declared grants. fields_of and record are small helpers. masked_entry returns name, whether it is set and, for values longer than eight characters, the last four characters, using chars and skip. embedded_traits is a getter on GuestSession.

## Test support and how the crate uses it
Lines: 2551-2646

A cfg test impl adds GuestSession::fresh to build a session in tests. cost_record turns a StepCost into a record. A withhold_tests module checks withhold_grants: withholding listen drops only that kind, withholding self-signal drops only that sys kind, and withholding nothing keeps every grant.

The rest of the kernel calls open_guest, dispatch_guest, close_guest, navigate_guest, tick_guest and inputs_of_guest from the program operation router, and kernel_introspect reads GuestSession and the paint helpers.
