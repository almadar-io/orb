## What this file is for
Lines: 1-17
This file defines NativeHost, the one native host of a server role kernel. It answers every ask a dispatch makes inside the process: rows from the entity source, os asks under the program's declared grants, credentials from the secret source, and random and clock from the operating system. The doc comment says each piece is an existing answerer (BlockingHost, PortHost, answer_os) and that this type owns them, so a host can share one answerer across threads and rebuild it when a program registers.

The imports pull the executor traits (ServiceHandler, SubstrateHandler, SubstrateFailure), the entity and secret source traits, the os host types, and the resumable layer's request and answer types IoRequest and IoAnswer, all defined elsewhere in the runtime crate. Arc is imported for shared ownership across threads.

## Type aliases for host callbacks
Lines: 19-33
Four aliases name the closure shapes a host plugs in. StreamEvents is a dyn Fn taking an optional CallSite and a Value, bound Send and Sync so it can be shared between threads. SubstrateWork is a Box of a FnOnce closure that returns a Result and is Send: work built on the asking thread and run elsewhere. SubstrateLater is a dyn Fn that builds that work from an op name and arguments. SubstrateSource is a boxed FnMut polled off the asking thread for stream items, and SubstrateStreams opens such a source for an op or returns None for an op that does not stream. A trait object (dyn Trait) is a value whose concrete type is hidden behind a trait, which lets the host store different closures behind one type.

## Placeholder implementations and run_guest
Lines: 35-79
NoProviders implements ServiceHandler by refusing every call with an Integration not configured message, matching the JS host's wording so a program sees one refusal everywhere; cancel does nothing. NoSecrets implements SecretSource and returns Ok(None) for every name, the credentials a guest kernel holds.

run_guest runs one guest session dispatch (EXEC-CONC-7). The let else pattern destructures an IoRequest::Guest, with the rest binding named fields and the dot dot ignoring others. A wire detached session with no live kernel is refused with a guest_failure. When the session has an entity source, it builds a fresh NativeHost with no secrets, the guest's grants and default handles, and runs run_guest_session with a closure that calls host.answer. Otherwise a hosted guest's asks are answered by its own host, and the closure here answers with an error.

## The NativeHost struct and its builders
Lines: 81-139
NativeHost derives Clone, which is cheap because every field is an Arc or a small table. It holds the entity source, the secrets, the OsGrantTable, the os handles, an on_event callback, and three optional substrate pieces. new takes grants as impl Into<OsGrantTable>, resolves anchors against the handles' anchors, and logs each problem with tracing::warn. The builder methods with_gpu, with_substrate, with_substrate_later and with_substrate_streams take self by value and return it, which is the builder idiom: each call consumes the host and hands back a changed one, so chains read naturally.

```mermaid
classDiagram
NativeHost --> EntitySource : source
NativeHost --> SecretSource : secrets
NativeHost --> OsHandles : handles
NativeHost --> SubstrateHandler : substrate
```

## Deferring work and answering
Lines: 141-214
defer_substrate handles a keyed substrate op with a declared route when a completion sink is installed. The sink check uses the question mark on an Option, so the function returns None when there is no sink. If the op streams and has an onMessage route, a stream is opened. Otherwise the work is built from the later hook, or by cloning the handler, op and arguments into a move closure and boxing it as SubstrateWork. The ask is answered ServiceDeferred and the outcome settles later through the sink (R-a).

answer_guest does the same for guest asks: GuestOpen and Guest requests run in place when unkeyed, run on their own thread through defer_guest when keyed and a sink exists, and fall through to None otherwise.

answer is the public method. It first tries the deferred paths with or_else. Otherwise it builds an OsHost with the grants for the asking orbital, a PortHost over it, and a BlockingHost with NoProviders and the substrate handler, and calls answer_with_ports. The structs borrow from self and from local closures, so lifetimes keep them from outliving the call.

```mermaid
sequenceDiagram
Dispatch->>NativeHost: answer request
NativeHost->>NativeHost: defer substrate or guest
NativeHost->>BlockingHost: answer_with_ports
BlockingHost->>Dispatch: IoAnswer
```

## Substrate and sink tests
Lines: 216-409
The tests module defines an Echo handler and helpers that build a host. The first tests check that a substrate ask reaches the handler, that a host without one names the op it cannot answer, and that prove asks reach the handler. A Settled sink sends outcomes through a std mpsc channel, so tests can wait with recv_timeout. They show a keyed routed ask returns ServiceDeferred and settles later, an unkeyed ask answers in place, a keyed ask with no sink answers in place, and a Gated handler that blocks proves unkeyed asks are answered while a keyed read is in flight and two keyed asks both settle. One edge test checks a deferred agent port op settles the result once, with no text copy.

## Guest session tests
Lines: 411-587
guest_session builds a real RuntimeKernel from a small JSON program with a Work trait moving from idle to done on GO. The tests check that a keyed guest dispatch runs on its own lane and settles, that the session kept its move, that an unkeyed dispatch answers in place, that a detached session is refused as unsupported, and that a missing trait moves nothing. EndedSessionHost implements the GuestHost trait with an answer for every method, and its request leg returns a SESSION_ENDED failure with status 409, so the tests can confirm the code survives both the keyed and unkeyed paths (G-CROSS-729). A last edge test shows a host with no sink refuses a keyed guest and says why. Other crates build NativeHost to serve programs and share it behind its Clone.
