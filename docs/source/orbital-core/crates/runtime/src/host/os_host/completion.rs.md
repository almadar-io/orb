## What this file is for
Lines: 1-52
This file handles the completion of a keyed os call that outlives the dispatch that made it (rule EXEC-QUEUE-10). The host answers such an ask ServiceDeferred at once and, when the operation ends, hands the outcome to an OsCompletionSink. KernelCompletionSink, defined later in the file, is the sink that turns an outcome into the event of the call's declared route and dispatches it into the kernel. The file sits in the os_host part of the runtime crate and is the bridge between asynchronous host work and the kernel's dispatch loop.

OsCompletionSink is a trait with the bounds Send and Sync, so one sink can be called from watcher and worker threads. complete is the one required method. settle, ended and attached have default empty bodies, so a sink that does not care can ignore them. message has a default body that builds a CallSite copy whose success route is the original's on_message route, using struct update syntax with dot dot, and forwards to complete. The attached method takes self: Arc<Self>, a receiver that consumes a shared pointer, which lets a sink register itself with the kernel.

## Completions, the open call table
Lines: 54-213
Completions holds what a program instance needs to track deferred calls. The fields are the sink behind a Mutex, a map of live keys to lease numbers, an AtomicU64 counter for new leases, a map of claimed completions still being delivered, and a record of denied answers. The derive Default lets the whole table start empty. Fields and methods marked cfg test exist only for tests, such as the observer hooks that report test phases.

A lease is the idea that makes cancellation and re-arming safe. begin_lease refuses a key that is already live and otherwise stores a fresh number from fetch_add. is_current, cancel_current and claim_current compare the lease before acting, so a worker that was cancelled cannot cancel, claim or message a key that was reopened later. claim_current also moves the key from live to delivering. deliver notes a denied error for the denial record and hands the outcome to the sink through deliver_with, which takes a FnOnce closure over a trait object reference and then decrements the delivering count. live_keys merges both maps, sorts and removes duplicates.

run_later runs work on a shared worker and delivers its outcome unless the key was cancelled first. Its closure parameter is bound FnOnce, Send and static, which means the work may be moved to another thread and may not borrow from the caller's stack.

```mermaid
stateDiagram-v2
[*] --> Live : begin_lease
Live --> Delivering : claim_current
Live --> Cancelled : cancel
Delivering --> [*] : deliver
```

## Deferred work and the spawn helper
Lines: 215-371
open_substrate_stream answers a keyed substrate op that has an onMessage route as a stream: it takes a lease, refuses a key that already has a stream, hands a polling closure to the stream pump (another module) and returns ServiceDeferred. defer_substrate and defer_guest run work on a thread of their own and settle the result through the sink. defer_substrate shapes the success payload with program_answer and completion_result and the failure with failure_payload, from the agent_ports module. A match on the start result turns KeyPending or a spawn error into an immediate failure answer.

spawn_later is generic over a result type T that is Send and static. It takes the work, and a plain function pointer deliver that knows how to hand a T to the sink. spawn_later_on takes a lease, remembers the thread's mount lineage, and schedules a boxed closure. Inside, catch_unwind with AssertUnwindSafe turns a panic in the work into a Crashed OsError instead of killing the thread, and the panic payload is downcast to a string for the message. Only the current lease may deliver. If scheduling fails, the key is released again.

```mermaid
flowchart LR
A[spawn_later] --> B[begin_lease]
B --> C[schedule job]
C --> D[work]
D --> E[claim_current]
E --> F[deliver]
```

## Stream polls, requesters and parked completions
Lines: 373-492
StreamPoll is an enum with five cases for one poll of a stream source: Item, Idle, Waiting, Ended and Failed. RunLaterError has KeyPending and Spawn. CompletionAnswerer and CompletionDone are aliases of dyn Fn trait objects: the first answers the host asks of a completion's own dispatch, the second is told how each completion dispatch ended.

OsSessionPending holds Arcs to the completions and the sink and implements the kernel's SessionPending trait by asking whether a session still has open keys. KernelCompletionSink is a struct whose kernel field is a std::sync::Weak, with a comment explaining why: the kernel holds the sink, so a strong pointer back would be a cycle and keep an ended kernel alive forever. ParkedCompletion, ParkedScope and Requester are plain data: a held completion for a .lolo kernel to run, the session guards it steps in, and who asked for a key (client, session, mount lineage and asker). Ended pairs a Mutex flag with a Condvar, so waiters can block until a dispatch ends.

```mermaid
classDiagram
KernelCompletionSink --> Requester : requesters
KernelCompletionSink --> ParkedCompletion : parked
KernelCompletionSink --> Ended : owners
ParkedCompletion --> Requester : requester
```

## DispatchScope
Lines: 494-584
DispatchScope represents one dispatch in flight. Its answer method wraps the host's answerer. For a keyed ask that may defer or open a stream, it registers the key to this dispatch before answering, because a watcher thread might complete the key before the answer returns, and releases the registration if the host neither deferred nor opened a stream. When the answer is open, it records the requester with requester_of_ask, and for finite keys also takes a lineage ticket. A store leg, a request made by the dispatch that awaits its own work, is released when the asking pass commits instead of when the dispatch ends, through mount_barrier::hold_until_pass_commits.

requester_of_ask reads the session from the call key through call_key_session, falls back to the dispatch's session, and decides an asker. The Drop impl is how the scope ends: when the scope is dropped it releases held work, releases each deferred key, sets the over flag and notifies all waiters. Drop is Rust's destructor trait, so ending the dispatch cannot be forgotten.

## KernelCompletionSink methods
Lines: 586-720
new stores a Weak pointer made with Arc::downgrade. park_completions, take_parked, parked_in and take_parked_in hold completions for a .lolo kernel to run and take them in arrival order, with partition splitting out those of one lineage. enter_parked upgrades the weak pointer and enters the session and asker, returning guards that undo that when dropped. begin_dispatch and begin_dispatch_for create a DispatchScope. session_pending checks whether any open requester holds a session. drive runs a Progress to its end through drive_blocking, answering through a scope. wait_for_owner blocks on the Condvar until the dispatch that deferred a key has ended, so a completion never runs before its asking dispatch has committed.

## Owner running and the sink trait impl
Lines: 722-900
The OwnerRunner impl runs a message sent to an owner as program session work, then reports through the done callback. owner_kernel chooses which kernel owns a site's row: a scheduler for a program wide row, the viewer's scheduler, or the program's kernel.

The impl of OsCompletionSink for KernelCompletionSink gives the trait its real behaviour. attached registers the sink with the kernel to serve owners. complete waits for the owner, finishes any TLS step, finds the route with completion_route and dispatches it. settle uses substrate_completion_event, and ended closes a stream's row with end_keyed_ask. dispatch_completion parks the completion when a .lolo kernel runs completions, or enters the requester's lineage, session and asker as guards, and calls dispatch_route then done. finish_tls has two cfg versions: with the wire-drivers feature it loops through kernel.tls_complete, answering the next raw ask, and without it returns the outcome unchanged. The tests module begins at line 888 with served_sink, a helper that builds a kernel, a NativeHost and a sink.

```mermaid
sequenceDiagram
Worker->>KernelCompletionSink: complete
KernelCompletionSink->>KernelCompletionSink: wait_for_owner
KernelCompletionSink->>RuntimeKernel: dispatch_route
RuntimeKernel->>KernelCompletionSink: delivered
```

## Store leg and requester tests
Lines: 901-1051
served_sink finishes by building a sink and installing it on the handles. The first tests check that a store leg's ask counts as asked only once its pass commits and that an ordinary ask is released with its dispatch. owner_kernel is checked to return the program's kernel for a plain site. A group of tests around scope_of and requester_of_ask encodes EXEC-FIELD-3: a program session completion for a viewer keeps that viewer as the asker, so the identity read as @user never falls back to the anonymous viewer. holds_session tests show that a session is held by asks made in it or made for its viewer.

## Route events, denials and frames
Lines: 1052-1331
Tests call completion_event and check that a success fires the success route with the result and key, a failure fires the failure route with error, kind and key, and an outcome with no declared route fires nothing. A denied answer is recorded once per message and other failures are not. A cancel_call test uses an OsHost and PortHost to show a deferred key can be cancelled once. A larger test builds a program and proves a completion goes to the frame row the call was made on, not the singleton.

lone_sink and contract_sink build sinks over small schemas. Tests show a success payload that breaks its route's declared payload contract fires the failure route, a refused success with no failure route is reported refused, and a completion after the kernel ended dispatches nothing. A lease test shows a re-armed key is freed by its own completion and not by the cancelled one. requester_sink checks that a completion runs in the session and for the client whose dispatch deferred its key, and that a finite key's requester is used once.

## Program wide traits and sessions
Lines: 1333-1600
These tests use JSON programs with a boot only trait Bg and a Panel page trait. boot_only_program and boot_emits_to_a_page_trait describe the programs. panel_seen_sink builds a kernel whose done callback reports the seen field each Panel step wrote, and upload_asked_by drives a GO dispatch through a scope so that Bg defers a keyed ask. The tests prove that a program wide trait's completion steps the asker's own instance of a per session trait (EXEC-DIST-9, G-ORBITAL-CORE-240), and that the program session's Panel keeps its own state.

session_sink and substrate_ask check where a keyed ask completes: in the program session when a program session step made it inside a client's dispatch, in the client's session when its own step made it, and in the dispatch's session when the key was not scoped by the kernel. Further tests show a deferral with no client runs as the anonymous viewer and a stream keeps its requester for every item. The helpers defers, listens, deferred and complete_on_a_thread build asks and run completions on threads.

## Ordering, panics, TLS and streams
Lines: 1602-1800
A test shows a completion waits for the dispatch that deferred its key and for no other: with two open dispatches, k2 runs once B ends while k1 still waits for A. Controls show a key no dispatch deferred runs at once, a refused stream open owns nothing, and a key the host did not defer is not waited for.

A panic test uses a custom sink named Heard, a struct implementing OsCompletionSink, to prove that work that panics answers its asker once with a Crashed failure naming the panic text, and frees the key. A message test checks the onMessage route fires and success never does. Two tests behind the wire-drivers feature show that a completion reads the TLS park its dispatch registers after the host deferred, so the program is never handed raw ciphertext. Stream tests with the Ends sink show that a source that ends tells the sink and cancel-call does not report an end.

```mermaid
flowchart LR
A[begin_dispatch] --> B[answer]
B --> C[key owned]
C --> D[complete waits]
D --> E[drop scope]
E --> F[dispatched]
```

## Lease and claim tests
Lines: 1801-1850
The test a_cancelled_worker_cannot_message_cancel_or_claim_a_reopened_key reopens a key after a cancel and checks that the old lease cannot message, cancel or claim it, while the current lease can. A second test shows a claimed completion cannot be cancelled and a cancelled one cannot be claimed. These cases explain why every state change in Completions compares a lease and not only a key.

## Delivery counts
Lines: 1851-1871
The test a_cancelled_key_delivers_nothing_and_a_live_key_delivers_once uses a counting sink and the test only finish helper to show a cancelled key never delivers and a live key delivers exactly once even if finish is called twice.

## Chained completions and how the crate uses this file
Lines: 1873-1910
The last test, with a Chain sink holding a Weak pointer to the completions, shows that a completion being delivered keeps its key open until a follow up call opens: a one shot a whose completion starts b must never show an instant with no open key, which is what the delivering map is for. Elsewhere in the crate, the native host defers keyed asks through Completions and installs a KernelCompletionSink as its sink, the kernel drives its dispatches inside DispatchScope values, and the stream pump and worker modules, defined elsewhere in os_host, feed this file.
