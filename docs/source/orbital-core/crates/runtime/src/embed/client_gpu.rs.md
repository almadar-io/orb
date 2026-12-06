## What this file is for
Lines: 1-28

This file holds the GPU asks that a client role kernel keeps for a host that installed a GPU answerer in it (EXEC-GPU-1). A client dispatch never waits for its host, so every gpu ask is answered as deferred and parked here, in the order it arrived. The host answers one at a time, and each outcome returns as its route event, dispatched with the payload held here, so no handle or byte crosses to the host.

It lives in the embed module of the runtime crate and borrows from its siblings: HeldGpuAsk, HeldGpuCompletion and held_completion from the server file, and CallSiteWire from the wire module. The use of the std prelude is unconditional here.

Held is a private struct with a flag, a VecDeque of asks, a HashMap of payloads keyed by a numeric ticket and a counter. A VecDeque is a double ended queue, good for taking from the front. ClientGpu is a pub(crate) struct that wraps Held in a Mutex from the base crate. The pub(crate) marker is a visibility rule: the item is usable anywhere in this crate and nowhere outside.

## Holding, taking and completing
Lines: 30-57

hold turns the flag on by locking the mutex and writing through the guard. Locking returns a guard that releases the lock when it goes out of scope, which is how Rust ties a lock to a borrow.

take_ask pops the oldest ask with pop_front, returning an Option because the queue may be empty. completion takes the kernel by reference, an ask by reference and an outcome that is a Result of Value or OsError. It calls held_completion and gives it a closure that stores the payload in the map under a fresh ticket and returns the ticket. The closure borrows self, and the lock lives only inside it. take_payload removes and returns the stored value for a ticket, so a payload can be read once.

```mermaid
flowchart LR
A[hold] --> B[ask queue]
C[take_ask] --> B
D[completion] --> E[payload map]
F[take_payload] --> E
```

## The DirectOs implementation
Lines: 59-97

ClientGpu implements the DirectOs trait with its ask method, which receives an IoRequest and an optional CallSite and may answer with an IoAnswer. The method starts with a let else on the Os variant of the request, returning None for any other kind. It then returns None unless the operation belongs to the Gpu family or the held flag is on, so other kinds of ask fall through to other answerers.

A call is routed when its site has a success or failure emit route. If the call has no key or is not routed, the answer is an Unsupported OsError with a message saying a client answers a gpu call later and needs a key and an emit route. Otherwise the ask is pushed on the queue with the site converted by CallSiteWire::from, and the answer is IoAnswer::ServiceDeferred.

```mermaid
sequenceDiagram
Kernel->>ClientGpu: ask
ClientGpu->>ClientGpu: check family and flag
ClientGpu->>Host: held ask queued
ClientGpu-->>Kernel: ServiceDeferred
```

## How the crate uses it
Lines: 97-97

The embedded kernel in the parent embed module owns a ClientGpu and installs it as an answerer when a host asks to hold GPU work. Its callers, defined elsewhere, use hold, take_ask, completion and take_payload. The types DirectOs, IoRequest, IoAnswer and CallSite come from the resumable module.
