## What this file is for
Lines: 1-36
This is the root module of the native operating-system host inside the runtime crate. It is the one place every native host reaches through answer_ports when the kernel issues an IoRequest::Os ask. Wasm hosts answer Os themselves, the way they answer Random, so this code is native only. The file routes an operation to its family module, and it owns the handle tables.

The module list at the top declares the family modules as public submodules: args, completion, ffi, fs, gpu, net, process, sys and stream_pump. Two are different. net_poll is private and compiled only on unix through a cfg attribute, and workers is pub(crate), so only the rest of the crate can see it. That is the visibility ladder: pub for the world, pub(crate) for the crate, no keyword for this module alone. The line pub use orbital_core_base::os_grants::* re-exports the grant types, so callers import them from here.

FIRST_HANDLE_ID is 3 because descriptors 0, 1 and 2 are the standard streams. IdCounter is a type alias for an Arc around an AtomicI64. Several tables share the one counter, so an id names exactly one thing, and os/close can tell a file descriptor from a socket. An atomic integer allows lock-free increments from many threads, and Arc gives shared ownership.

## The handle slab
Lines: 37-77
HandleSlab is a generic struct over any entry type T. It holds the shared counter and a Mutex around a HashMap from i64 to T. The Mutex comes from orbital_core_base::sync, so its lock call returns the guard directly.

insert takes the next id with fetch_add under SeqCst ordering, stores the entry and returns the id. The method named with is the most instructive. It takes a closure bound as impl FnOnce(&mut T) -> R, runs it on the entry inside the lock and returns Option<R>. The caller never holds a reference that outlives the lock, which is how the borrow checker is satisfied without handing out guards. remove, contains, clear and drain finish the API. drain empties the map and collects the values into a Vec.

```mermaid
classDiagram
HandleSlab --> IdCounter : draws ids
HandleSlab --> Mutex : guards entries
HandleSlab --> HashMap : stores T
OsHandles --> HandleSlab : tables own slabs
```

## OsHandles and the host struct
Lines: 78-160
OsHandles gathers everything one program instance owns: the fs table, the process table, the net table, the ffi table, an optional gpu answerer in a RwLock, the completions, the anchors and the kv stores. The doc comment says close_all runs at teardown. The Default implementation builds one shared IdCounter starting at FIRST_HANDLE_ID and clones the Arc into the fs and net tables, which is how those two share a sequence.

The impl block adds set_env and env_value. A per-instance override map is consulted first, and an entry of None means the variable is explicitly unset. Otherwise the boot snapshot in anchors.env is read. install_gpu stores a trait object, Arc<dyn GpuAnswerer>, behind a write lock. Until one is installed, every gpu ask answers unsupported. cancel_completion forwards to the completions object, and close_all clears every table and tells the gpu answerer to close.

OsHost is the borrowed bundle handed to the answerer. Its lifetime parameter 'a says every reference inside lives at least as long as the host value. It carries the grants, the handles, an on_event callback as a dyn Fn reference, and an optional secrets source. How the SecretSource trait and CallSite are defined is in other files.

## Dispatch and deferral
Lines: 161-232
dispatch takes an OsOp and matches on family_of(op), the function from orbital_core_base that maps each operation to an OsFamily. Each arm calls the family's answer function. The result type is Option<Result<Value, OsError>>. None means "this family does not own that handle". The Gpu and Kv arms wrap the result in Some. Dev answers unsupported because the host has no devices. Mem and Kernel answer unsupported because the kernel owns them, never a host.

The match is exhaustive, so adding a family forces an edit here. A second match on the pair (answered, op) handles one special case. os/close takes either an fd or a socket, so when the fs table answers None, the net table is asked. finish_answer then turns a remaining None into a closed error for Close, or an unsupported error for any other op.

defer runs a keyed call in the background when the op defers completion and the host has a completion sink. The question mark on key and site returns None early when either is absent. A match on op sends Wait, Read, Send, Recv, Recvfrom, StdinRead, FfiCall and the gpu opens to their later functions, and the rest of the fs family goes to fs::later. The comment cites EXEC-QUEUE-10.

```mermaid
flowchart LR
A[answer_os] --> B[defer]
A --> C[dispatch]
C --> D[family answer]
C --> E[finish_answer]
B --> F[later functions]
```

## answer_os, the entry point
Lines: 233-270
answer_os is the public function. It destructures the request with a let-else: anything that is not IoRequest::Os returns a service error. With no host configured, every op answers unsupported, which the doc comment calls closed by default.

The function opens a trace span and then resolves arguments in two steps. resolve_anchored_args replaces anchored paths and ports with concrete values. Then resolve_credential_segments, from orbital_core_base::os, substitutes credential segments, reading secrets through a closure named held. That closure is cast to a trait-object reference so it fits the optional source parameter. Either step can fail early with an OsError.

If defer starts the operation, the answer is ServiceDeferred. Otherwise dispatch runs in place and its value is wrapped in Secret::new, so a successful answer cannot be printed by accident.

## The tests
Lines: 272-1016
The test module is long and is built around a few helpers: ask, with_host, anchored_value and os_answer, which builds an Os request and unwraps the answer. The early tests check that a native host refuses os/fetch with a typed unsupported error, and that os/recv on an unknown socket is a closed-handle error instead.

A conformance check follows. NOT_RUN is a const slice of name and reason pairs for operators that cannot run in a unit fixture. assert_answers_the_table_shape looks the operator up in the language registry, reads its declared success payload and checks that every answered field is declared and has the right type, and every declared non-optional field is present. Small should_panic tests prove the checker itself rejects bad shapes. A large test then runs nearly every op against real temp files, a spawned shell, TCP and UDP sockets on loopback, and an in-memory kv store, and asserts that run plus excused equals every declared operator.

Later tests cover anchors. They show a path resolved at the boot anchor and checked against the grant, climbing above the anchor refused, a symlinked package directory covered by its canonical files, and an env anchor that is unset or empty answering not found. Others show that a bare command grant resolves to an absolute path at boot and is never re-looked-up, that the exe anchor spawns the running binary only under a grant, and that a spawn which sets PATH needs an env grant. The last tests check every op has no host answer without a host, that every op belongs to one family with fixed counts, that devices answer unsupported, that closing an unknown handle is closed rather than unsupported, and that fds and sockets share one id sequence, which the HandleSlab test confirms.

## How the crate uses it
Lines: 1016-1016
Native hosts build an OsHost from their grants and handles, then call answer_os for each Os ask. The family modules named at the top hold the real work, and the types for grants, errors and operators come from orbital_core_base. The kernel side that creates the requests is in other files.
