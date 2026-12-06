## What this file is for
Lines: 1-7

This file is the contract of a client kernel: what a view dispatches into and what it gets back. The header says the UI package's kernel client, built over the kernel's client WebAssembly build, implements it. The file holds only types and no run-time code. The imports are type-only: several types from the core package and the CircuitStore type from the circuit-store file.

## Outcomes and hooks
Lines: 8-61

ClientKernelOutcome is the settled result of one dispatch. It has the EventResponse, the DispatchMode and optional fields. localPainted says the local arm's response was already handed to onLocal, so serverEffects holds only what the server's fold added. serverPainted says each host answer was already painted as it landed. serverEffects is typed with Pick of EventResponse for clientEffectsByTrait, a utility type that takes just one field. tickSettled is an optional Promise for a tick-lane dispatch, resolving to what the post added, or undefined when a newer firing superseded it. The drain never waits on it.

ClientDispatchHooks has optional onLocal and onServer callbacks, and ClientMountHooks has the same with a trait argument for onLocal. ClientEmitOutcome wraps one response. ClientMountOutcome lists each seed's local run, whether any mount leg was posted, success and error, rejections reported by posted legs, the server effects, and the emitted events. Optional callbacks let a caller paint early without the kernel knowing how painting works.

```mermaid
classDiagram
class ClientKernel
class ClientKernelOutcome
class ClientDispatchHooks
class ClientMountOutcome
ClientKernel --> ClientKernelOutcome : dispatch
ClientKernel --> ClientMountOutcome : dispatchMount
ClientKernel --> ClientDispatchHooks : hooks
```

## The ClientKernel interface
Lines: 63-128

The long comment on dispatch describes the queue. Events go through a first-in first-out queue per kernel, so one entry's local dispatch, post, fold and store notify all complete before the next entry's local dispatch begins. That is the twin of the Rust client's serial queue, adapted to JavaScript where two back-to-back calls would otherwise interleave. An entry stamped as a tick coalesces onto a pending tick entry with the same event and target trait: only the payload is replaced and every caller gets that one entry's outcome. A tick entry resolves after its local dispatch and posts on a newest-wins lane outside the queue with no rollback, so a tick never delays a command.

dispatchProgress dispatches a server-pushed live message of this client's own running request, outside the queue, because the request producing it is the entry the queue is waiting on. foldHostDispatch shows the result of a dispatch the host ran on its own, so effects happen once, on the host. deliverEmit hands the kernel an emit that happened outside it, and the kernel decides who hears it, with an optional list of steps the host already ran so listeners are not run twice. deliverToListeners hands over an emit another client made, which reaches declared listens routes only. deliverOriginEmit handles the live message of this client's own call, where a route back to the emitter under the emitted name does not run twice. dispatchMount mounts several seeds in one queue entry, with a base typed with Pick of request fields. The readonly store field exposes the CircuitStore.

## The local fold interface
Lines: 130-139

LocalFoldKernel has one method, foldLocalResponse, taking a response, a flag for tracing hops and a flag for notifying. The comment says it shows the result of a dispatch this kernel already ran: states, rows and paint land in the store, nothing runs and nothing is posted, and unlike foldHostDispatch the server fold is never called. A frame folds several responses and notifies only on the last.

The local-fold file implements LocalFoldKernel, and the UI package implements ClientKernel. Views and hooks program against these types.
