## What this file is for
Lines: 1-53
This file builds the kernel-backed client role for the web renderer. Its header says it provides a ClientKernel, the surface that useCircuitKernel hands every hook, whose decisions are made by the Rust client-role kernel running as WebAssembly. Dispatches, folds, rollbacks and tick frames are kernel calls, and this module only moves their results: server legs go out over the provider's transport and come back through applyServerResponse, and each response is mirrored into the CircuitStore.

The imports pull types from the core package and runtime helpers from shell-runtime, such as createLocalFold, paintResponse and traceResponse, plus a tick driver, a logger, a key-value port and an identity cache. The type aliases at the end use Awaited, ReturnType and Parameters. They derive types from the existing ClientKernel signatures, so they cannot drift from them.

## KernelClient, PageEntry and options
Lines: 55-114
KernelClient is an interface that extends ClientKernel. Extending means every ClientKernel member is kept and these are added: frame, framePause, frameResume, startFrames, enter, leave, routeMounts, pageCircuit, traitState, sessionTheme, traitConfig, traitSurface and traceStream. The doc comments name the rules, for example that the kernel decides which ticks are due and that frame never waits on the dispatch queue. PageEntry holds the seeds to mount and the names of traits that left. KernelClientOptions gathers the kernel instance as a promise, the store, a trait index, an optional transport, a topology promise, and optional observer, gpu and kvStore entries. A question mark on a field makes it optional.

```mermaid
classDiagram
ClientKernel <|-- KernelClient
KernelClient --> PageEntry : enter
KernelClientOptions --> CircuitStore : store
KernelClientOptions --> EventTransport : transport
```

## Module-level helpers and per-kernel tables
Lines: 116-179
defaultFrameScheduler uses requestAnimationFrame when it exists and otherwise a sixteen millisecond timer, returning a cancel function in both cases. parse is a generic function: the type parameter T lets one body serve every JSON shape, though it trusts the caller. heldByKernel is a WeakMap keyed by KernelInstance, with heldOf creating a HeldValues table on demand. A WeakMap holds its keys weakly, so a dropped kernel can be collected. readAnswer releases ids the kernel let go of, then reads the text with held values. foldTurnsByKernel keeps the waiters for queued folds (EXEC-CONC-8), and liveStoreByKernel keeps the newest store so a late answer paints the current page. weakRoute wraps a callback in a WeakRef so the wasm side does not keep it alive through a cycle.

## createKernelClient setup
Lines: 181-260
createKernelClient destructures the options and defines a store Proxy that forwards each property read to the live store. A Proxy is an object whose property access is intercepted by a handler, here a get trap. The ready promise waits for the instance and the gpu answerer, records the loaded kernel, registers a browser key-value port when kvStore is set, seeds a cached identity and installs the gpu route. visibleGroups lists traits that have a tick marked while visible, together with their presence groups. runQueuedFolds drains nextFold, finds the waiting turn by ticket, and either rejects with an Error or resolves it. foldInOrder, deliverInOrder and deliverOriginInOrder call the kernel and pass the progress to settleProgress. That function returns a resolved promise when applied, and otherwise stores a turn in the table and schedules a microtask. endFlight ends a flight and drains the queue, and flightOf throws if a wire owes a leg without a flight.

```mermaid
sequenceDiagram
participant Client
participant Kernel
participant Turns
Client->>Kernel: foldInOrder
Kernel-->>Client: queued ticket
Client->>Turns: store waiter
Client->>Kernel: nextFold
Kernel-->>Turns: ticket answered
```

## Mirroring, tracing and planning legs
Lines: 262-367
mirror paints an in-process response into the store through paintResponse. framesSince reads a frame delta from the kernel. traceStreams is a Set of subscribers, and publishTrace parses the trace views the kernel recorded and queues each item for streams whose traits moved. movedTraits narrows untyped JSON with isJsonObject, a type guard that tells the compiler a value has a given shape. trace combines the observer report with the published stream items. syncStates copies the kernel's state into the store when it differs. restore replays a snapshot after a rejection, rolls the store back and returns the client effects. The Posted and PlannedLeg interfaces describe what a post produces and what a leg needs. planDispatch chooses between the wire's server legs, a stateful leg for hosts that keep circuit state, or no legs at all.

## Reseeding and sending legs
Lines: 369-517
mountedSeeds and mountedBase remember what each orbital mounted so a reconnect can open the same page. foldAnswer folds a host answer, mirrors the result and syncs states, following the rule in EXEC-DIST-4 that client state is never the host's report. resyncFrames asks the host for a frame snapshot when the numbering has a gap (EXEC-DIST-7). remount posts a reseed leg built by the kernel. sendReseeding sends a request and catches SessionEndedError; the instanceof check inside the catch rethrows any other error, and otherwise the function remounts and sends again, with a second fallback that revives the session from other mounted orbitals. sendLegs is the core loop: a queue of legs is posted one at a time, each answer is folded, rolled back on failure, and any extra legs the fold owes are pushed to the same queue. It accumulates emits, effects and rejections into a single Posted result.

```mermaid
flowchart LR
A[sendLegs] --> B[sendReseeding]
B -->|session ended| C[remount]
A --> D[foldInOrder]
D -->|owes more| A
A --> E[restore]
```

## Posting, frames and dispatch
Lines: 519-641
post computes the plan, opens the awaiting window in the store, sends the legs and always ends the window in a finally block. A finally block runs whether the code inside succeeded or threw. framePost builds the port that tick frames use to post dispatches and browser legs. tickPorts bundles the kernel frame call, which updates presence and releases held values, together with the local fold, the post port and the held table. dispatchOne is the main dispatch path: it requires targetTrait, awaits ready and scopeTail so declarations apply in order, handles a runTick request, and otherwise calls dispatch or dispatchHeld and settles the wire. deliverGpuCompletion turns a finished gpu ask into a dispatch of its own and paints it through the registered frame painters. settleDispatch logs, traces, mirrors and notifies, returns early when there is nothing to post, runs the local hooks, then posts and builds the outcome.

## Mount, deliver and the client object
Lines: 643-835
settleMount throws TraitMountError when a mount failed, records mounted seeds, mirrors every wire, calls hook callbacks, and posts the announced browser mount first (EXEC-SEED-7). It then groups the legs by their oldest flight, sorts them, ends flights that need no post, and sends each group. Remaining hops are posted last (EXEC-DIST-10). deliver opens a flight, folds an outside emit, mirrors it and posts the legs the fold owes. release posts the legs for traits that left a page. The client object is assembled next: dispatch, dispatchProgress, foldHostDispatch, the three deliver functions, dispatchMount, routeMounts and pageCircuit. enter chains onto scopeTail, a promise used as a queue so calls run in order, and leave releases only this client's page.

```mermaid
flowchart LR
A[dispatchMount] --> B[settleMount]
B --> C[sendLegs]
B --> D[post]
B --> E[endFlight]
```

## Frame clock and the end of the main part
Lines: 837-900
frame runs one tick frame through runTickFrame and publishes trace items. startFrames registers the painter, watches presence groups and builds a visibility port over the document's visibilitychange event. Once ready, it creates a tick driver with a scheduler adapter that numbers handles and stores their cancel functions in a Map. The returned function marks the client stopped, removes the painter, stops the driver and releases the watches. traceStream begins by adding a stream record to the set.

## Trace stream tail
Lines: 901-905
The traceStream method finishes by turning tracing on in the kernel once it is ready, logging an error if that fails. The function it returns removes the stream, updates whether costs are measured and turns tracing off when no streams remain. The loaded variable is read with optional chaining because the kernel may not be loaded yet.

## Read accessors
Lines: 906-918
traitState and sessionTheme read straight from the loaded kernel. traitConfig caches parsed TraitConfig values in the configs Map so each trait is parsed once. traitSurface asks the kernel a contractQuery with a JSON body of kind traitSurface, and parses the answer. All of them return undefined until the kernel has loaded.

```mermaid
flowchart LR
A[traitConfig] --> B[configs cache]
A --> C[KernelInstance]
D[traitSurface] --> C
```

## How the crate uses it
Lines: 919-921
createKernelClient returns the client object. The lazy wrapper in kernel-client-lazy.ts imports this module dynamically and forwards every call to it, and the hooks that consume ClientKernel are defined elsewhere in the renderer.
