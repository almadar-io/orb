## What this file is for
Lines: 1-48

This file defines ClientKernel, the client-role kernel. Its header says it combines one in-process RuntimeKernel in the Client environment, the one ServerLegCollector that collects work that must go to the server, and an optional ServerBridge that posts the resulting server leg and folds the answer back. Every client-role caller drives events through this one path, and KernelBridge in bridge.rs remains the separate full-dispatch path for headless verification.

The header also states the three dispatch modes. A HybridClientOnly trait never posts for its own effects, though a leg that remains belongs to a downstream listener and is awaited like the next mode. A RuntimeOptimistic trait has already committed locally, so a failed post restores the snapshot taken before the dispatch. A PersistedAwaited trait posts and folds the answer before returning, but the response handed back is still the local one. The imports pull in the embedded kernel, the response type, the Mutex and Condvar from a base sync module, and atomics.

## Ordering server flights
Lines: 49-148

FlightOrder, FlightState, Flight and FlightLease make sure server legs settle in the order their dispatches began, even when different threads settle them. FlightOrder holds a Mutex around a FlightState and a Condvar. open takes self as an Arc, a receiver type that lets the method clone the Arc into the new Flight. It hands out increasing numbers.

Flight::claim moves its atomic status from 0 to 1 with compare_exchange, which fails if the flight was already settled, and then waits on the Condvar until its number is the oldest. The lease it returns is a guard: when FlightLease is dropped, the Drop trait runs and tells the order the number is finished. Flight also implements Drop, so a flight that is never settled still frees its place. RAII, which ties cleanup to the end of a scope, is the idea here. next_client_id builds a random id from the OS under the std feature and a counter otherwise.

```mermaid
stateDiagram-v2
[*] --> Open : FlightOrder open
Open --> Claimed : claim waits its turn
Claimed --> Finished : FlightLease drop
Open --> Finished : Flight drop
```

## ClientKernel and the Begun types
Lines: 150-268

ClientKernel holds an EmbeddedKernel, the optional Arc of dyn ServerBridge, a set of server-hosted entity names, a begin_order Mutex that serialises local cascades, the FlightOrder, the optional live feed behind a Mutex, and a list of what was mounted for each orbital.

BegunDispatch, BegunMount and BegunFrame are values for a split dispatch. A caller first runs the local half and paints the result, then calls a settle method, possibly on another thread, to post the server legs. They derive Debug and Clone. Their small methods return borrowed slices or iterators, such as locals, which returns impl Iterator over the announced dispatch chained with the seeds.

```mermaid
classDiagram
ClientKernel --> BegunDispatch : begin
ClientKernel --> BegunMount : begin_mount
ClientKernel --> BegunFrame : begin_frame
BegunDispatch --> Flight : flight
```

## Construction, rows, theme and the live feed
Lines: 270-471

new walks every orbital's entities, using std::iter::once and chain, and records those that are not client-resident as server hosted. It then builds an EmbeddedKernel with a fresh client id. register_lazy forwards a lazy program. resolve_rows sends a row-set reference to the bridge only for a server-hosted entity, otherwise to the embedded kernel, using a match with a guard on the Option. seed shares seed_into with KernelBridge.

Theme methods pass through to the inner kernel, and canvas_theme serialises the result of canvas_theme with unwrap_or_default. awaiting_motion reads the motion token and returns a Duration only when skeletons are on. open_feed keeps one stream per client, set_bearer forwards to the bridge, and drain_feed returns what the stream carried.

fold_peer_emit and fold_host_dispatch fold what other clients or the host did. A failed host dispatch applies nothing. One that names traits not declared here still passes its emits to local listeners. Both finish through the server-response fold and post any legs the fold owes.

## Ticks and frames
Lines: 472-633

tick runs one scheduled tick through dispatch_tick under the begin_order lock, builds outcomes from the tick and every emit cascade it began, and opens a flight only if a cascade has server legs. The line drop of the lock guard before claiming the flight releases the mutex early, a case where explicit drop controls how long a guard lives. Then it posts each emit's legs in turn and stops on a failure.

frame runs begin_frame and settle_frame_with_bases. begin_frame calls frame_client on the embedded kernel, logs tick errors, and returns the local responses with emits cleared, since the cascade already delivered them. settle_frame posts each dispatch's legs. page_mounts, declares_trait, tick_count and owning_orbital are thin helpers. The transpose call on Option of Result turns a missing flight into Ok(None) and a failed claim into an error.

## Mounting, dispatching and settling
Lines: 635-774

snapshot_trait and restore_trait expose the rollback tools. remount and mount are generic over an iterator of anything that converts into String, with a where clause that states the bounds I: IntoIterator<Item = S> and S: Into<String>. set_trait_on_screen reports presence.

dispatch is begin followed by settle_with_base. begin takes the begin_order lock, runs begin_untracked, and opens a flight only if there are legs. begin_untracked asks the kernel for dispatch_with_server_leg and clears emitted events from the local response. settle posts the legs and returns only what the server added.

```mermaid
sequenceDiagram
Caller->>ClientKernel: begin
ClientKernel-->>Caller: BegunDispatch
Caller->>ClientKernel: settle
ClientKernel->>ServerBridge: send_request
ServerBridge-->>ClientKernel: EventResponse
```

## Mount batches and session revival
Lines: 776-996

begin_mount, begin_route_mount and begin_route_mount_crumbed are the same operation with more optional arguments, each calling the next. They announce a route, run each seed's local cascade, and collect the results into Result of Vec with collect, which stops at the first error. settle_mount asks the embedded kernel to plan the mount into legs and hops, then posts one leg per owning orbital. A failed leg rolls back every seed it carried, using a closure called rollback.

record_mounted remembers what was mounted on each orbital. send_reseeding posts a leg and, if the host says the session ended, mounts again with the frames this client holds and retries. revive_session rebuilds those mount legs and folds each answer.

## Folding and posting legs
Lines: 998-1135

fold_answer applies a server answer to the embedded kernel, appends what the server added and what the fold produced, and posts legs the fold owes. post_owed drains a VecDeque of owed legs in a loop, because each answer may owe more.

post_legs posts a dispatch's legs per mode with a match on the DispatchMode enum. Under RuntimeOptimistic, success is folded, a failed answer restores the snapshot and returns it, and a transport error restores and propagates. Under PersistedAwaited and HybridClientOnly, the question mark propagates failure. With no bridge, the legs are dropped with a warning. server_own builds the part of an answer the host must show beyond the fold. The file ends with a mod tests declaration for the tests file. The ClientCore in client_core.rs holds an Arc of this type and calls its methods, as described in that file.
