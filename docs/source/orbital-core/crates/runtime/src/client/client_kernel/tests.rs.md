## What this file is for
Lines: 1-44

This is the test module of client_kernel.rs, attached by the mod tests declaration at the end of that file. It starts with use super::*, so the tests can reach private items such as the embedded field of ClientKernel. It adds imports for the entity source trait, the base Mutex, and the bus event types.

Most tests build a program as JSON with serde_json::json!, convert it with from_json_value, and drive a ClientKernel directly. The first test checks that a mount's seeder INIT must not reach a sibling before that sibling's own INIT: after remount, the Body trait receives SEED only after its own INIT and ends in the seeded state.

## Fixtures and fake bridges
Lines: 46-233

Three fixtures cover the three dispatch modes. persisted_awaited_with_watcher_schema has a Persistor that persists a Note and emits CREATED, and a Watcher that listens. hybrid_with_stray_persist_schema has a client trait that carries a persist effect on purpose. runtime_optimistic_with_call_service_schema has an optimistic trait with a call-service effect.

PanicBridge and ScriptedBridge both implement the ServerBridge trait for a test. PanicBridge panics in every method, so a test using it proves the bridge is never called. ScriptedBridge keeps a Mutex around a list of canned responses and a list of the requests it saw, and returns the next response on each call. A trait impl for a test type is a plain way to build a mock in Rust, with no mocking library.

```mermaid
classDiagram
ServerBridge <|-- PanicBridge
ServerBridge <|-- ScriptedBridge
ServerBridge <|-- RecordingBridge
ServerBridge <|-- RecordingServer
ServerBridge <|-- EndingServer
```

## Modes and flights
Lines: 235-495

The first group checks mode behaviour. A hybrid client trait never posts. A local seed whose cascade reaches a listener that needs the server does post that listener's leg. A PersistedAwaited dispatch posts, folds the server's row into the entity source, returns the local response, and does not run an echoed event twice.

The begin test shows that begin paints locally and posts nothing until settle, and settle adds only what the server answered. The flight tests start two dispatches and settle the second on a worker thread with std::thread::spawn and an mpsc channel. The second must wait until the first settles, and recv_timeout proves it did not finish early. Dropping an unsettled flight releases the next one, which tests the Drop implementation in the main file. Two tests check that a server-denied persist reaches the settled response and that an answer with no outcomes adds none.

## Optimistic rollback
Lines: 497-645

The RuntimeOptimistic tests check that a failed leg restores the trait to idle and leaves the entity absent. A sibling trait Hud that is bound to the same entity gets repainted with the restored value, 0 instead of the optimistic 5. If the transport itself fails, the repaint stays queued for the next response, since no response could carry it. A control test shows that a successful leg adds no repaint beyond the commit. The offline test shows that with no bridge the local response is returned and nothing lands.

## Ticks and cross-orbital legs
Lines: 647-948

RecordingBridge records each orbital and event it receives. The helper functions ticker_trait, listener_trait, persistor_trait, orbital and schema_of build JSON pieces. Because JSON fixtures are values, one fixture function can be tweaked, for example listener_trait_named changes the name field by indexing the value.

The tests show that a tick emit fans out to its listener and the response carries no replayable emit, that a cross-orbital tick leg posts to the orbital that owns the target trait, that begin_frame exposes local tick results before posting and the first interval pass only arms the clock, and that a cross-orbital dispatch leg goes to the right orbital. appliesTo tests check that a tick restricted to another state does not fire and that absent or empty appliesTo means every state.

```mermaid
sequenceDiagram
Test->>ClientKernel: begin_frame
ClientKernel-->>Test: BegunFrame
Test->>ClientKernel: settle_frame
ClientKernel->>RecordingBridge: send_request
```

## Mount batches
Lines: 950-1156

mount_schema has three traits. RecordingServer wraps a real KernelBridge and records each request, and can be told to fail. The mount test shows each seed paints in order, nothing is posted before settle, only the server-backed seeds are awaited, and one mount leg is posted rather than one request per seed. After settle, the List trait reached ready, so the folded leg delivered the LOADED event.

Further tests show that a server fetch mount returns a client listener's render and state, that a mount with no server-backed seed posts nothing, and that a failed leg is reported as an error.

## Fold-owed legs and listen sources
Lines: 1158-1335

books_schema and added_answer build a case where the server's answer itself owes the host another leg, a refetch after persist success. The test checks the calls are ADD then ADDED in one dispatch, and a control checks a fold that owes nothing posts once. The listen-source tests check that a dispatch to a trait with no arm still delivers to a listener that names it, with the states the web shell gets. The last test here checks that a settled answer carries the server's own renders and undelivered emits but not an echo of one already delivered.

## Browser chains, announces and mount parity
Lines: 1337-1533

browser_chain_kernel builds three traits where the host's replay never runs the middle one, so the hop the client computed is posted after the mount leg. The twin control checks that when the seed emits straight to the server trait there is no extra hop. mount_announce_schema checks that a route mount delivers a $MOUNT to client listeners before the seeds and posts their server work before the mount leg, with a control for a mount naming no route.

library_kernel checks parity: the native client posts the same mount legs as the web's EmbeddedKernel plans, by building a second kernel and comparing the posted mounts with assert_eq. A control shows a client seed that emits nothing leaves its page waiting.

## Session revival and the live feed
Lines: 1535-1651

EndingServer refuses one non-mount request with SessionEnded, as the host does when a client's streams dropped. The test shows the leg is refused, the client mounts again with the seeds it holds, and the leg is posted again. The posted helper formats the history as strings so the order is visible: mount, LOAD, mount, LOAD.

FeedCounter and CountedFeed count live streams with atomics. CountedFeed implements Drop to decrement a counter, a way to observe ownership. The test shows that opening the feed twice opens one stream and keeps it, and a bridge with no stream opens none.

## Pushed host dispatches
Lines: 1653-1748

vault_chain_kernel builds a Reader on the client and a Vault on the server that read parts in a chain. pushed_part builds a PushedDispatch value as the live stream would deliver it. The test calls fold_host_dispatch three times with offsets 0, 1 and 2 and checks that each push reaches the client listener, which asks for the next part by posting a LOAD, until the Reader reaches loaded. The control test shows that a pushed dispatch nobody here listens to posts nothing.

The file is compiled only for tests, so nothing else in the crate uses it.
