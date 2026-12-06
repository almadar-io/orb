## What this file is for
Lines: 1-107
This file defines OrbitalServerRuntime, the Node host that runs a registered program on the kernel. The header says it answers the kernel's asks for rows, services, secrets, os and live streams, drives the ticks and mounts, and serves no HTTP routes. A served program composes std-http-server for that. It is the largest file of the Node host.

The top of the file is imports and loggers. Several named loggers made with createLogger give separate debug channels for effects, the bus, render-ui, cross-orbital cascades, persistence and registration. A constant TICK_PASS_MS of 16 sets how often the host asks the kernel which ticks are due. A type-only import of AsyncLocalStorage keeps the value out of browser bundles, because the real module is loaded later by a dynamic import. isNodeEnv checks the process object so browser consumers skip Node-only paths. Most types come from core and shell-runtime, and the file re-exports the wire types from core with an export type list.

## Public types and configuration
Lines: 108-236
RuntimeOrbitalSchema and RuntimeOrbital are deprecated aliases for core types. PushItem is a discriminated union on type: an event item or an effect item, each carrying data and an optional timestamp. RegisteredOrbital wraps an orbital definition. LiveBroadcastItem describes one persist success emit handed to the live sink, and its target field is a string union, peers or origin. HostDispatchItem holds the result of a dispatch the host ran on its own for a tab.

LoaderConfig has a basePath. OrbitalServerRuntimeConfig lists every option as optional: debug, a tick relay interval, partial effect handlers, a persistence adapter, loader config, context extensions, the program host with cwd and optional orb binary, the kernel module, secret port options, an osHost factory that receives a grant port, and a clock function. Optional properties let a host name only what it overrides. The persistence types are imported mid-file, which works because import declarations are hoisted.

## Registration state and the registration epoch
Lines: 237-416
UnresolvedProgramError extends Error with a fixed name. needsResolving loops over orbitals and traits and returns true when a trait is still a bare reference with no resolved copy; the check uses the in operator to narrow a union. RegisterOptions carries lazyDir.

The class declares its fields: a Map of registered orbitals, the event bus, the config, an owned store, the kernel engine, the program surface, the os handle, timers and sinks. A getter named persistence returns the configured adapter or the owned store, and throws if neither exists. The constructor installs the Node host ports and copies the config.

ensureProgramHandlers lazily imports createProgramHandlers with a dynamic import, merges the handlers under the user's, and caches the promise so it runs once. The long comments explain the registration epoch: a promise that register chains onto, so a dispatch that arrives mid-swap waits instead of getting a premature not-found. register chains doRegister on both fulfillment and rejection, so one failed registration does not block the next. Inside a bracket, it calls doRegister directly to avoid deadlock.

```mermaid
sequenceDiagram
Host->>Runtime: register schema
Runtime->>Epoch: chain on previous
Epoch->>Runtime: doRegister
Runtime->>Kernel: openKernel
```

## Registering and opening the kernel
Lines: 417-662
doRegister loads the kernel module, installs the kernel evaluator, opens the owned store, resolves a program that has unresolved references through orb, checks that a program with lazy pages was given a folder, registers each orbital, opens the kernel and stores the resolved schema. registerFromFile reads and parses a file, wrapping JSON errors, and passes the directory as lazyDir. resolveWithOrb dynamically imports the program module and calls programResolveSchema, and registerOrbitalAsync binds declared collections to persistence.

secretPorts builds secret ports, adding a Node token post that uses the kernel's egress and public-address rules. kernelPorts returns the KernelHostPorts object by spreading in optional members only when defined, and defines callService with a default fallback, a substrateStream for the program live operation, servicePorts, deliverLive and deferCallOutcome. Many closures capture this, so the ports always reach the current engine. deliverLiveMessage stamps a live message as its calling trait and sends it to the bus and to the origin tab.

openKernel inlines trait references, refuses any trait still left as a reference, cancels in-flight calls, disposes the old engine and os handle, builds a new os host, opens a KernelEngine with the ports and lazy folder, marks it stateful, reads the program surface, restarts the tick clock and mounts boot endpoints. mountBootEndpoints groups the kernel's server boot seeds by owning orbital and evaluates one request per group, throwing when one fails.

```mermaid
flowchart LR
A[register] --> B[doRegister]
B --> C[resolveWithOrb]
B --> D[openKernel]
D --> E[KernelEngine]
D --> F[Tick clock]
D --> G[Boot mounts]
```

## Ticks, teardown and the registration bracket
Lines: 663-826
contractEngine returns the running engine or a program-less engine that refuses every input. requireKernelEngine throws if there is none. tickPass asks the engine which ticks are due, using performance.now, and starts each with void executeTick, which sends a runTick request through processOrbitalEvent and logs failures. restartTickClock starts a setInterval only when the program declares ticks; the host owns the timer and the kernel decides what fires. cleanupTicks clears both timers.

unregisterAll clears orbitals, cancels calls, disposes the engine and os handle, clears the bus, and stamps a new epoch unless a bracket is open. withRegistrationMutation is generic over the callback result. It publishes a pending gate synchronously, uses AsyncLocalStorage to tell a call nested inside a bracket from a concurrent caller, and runs the callback inside als.run with a Symbol token. A try and finally releases the gate and decrements the depth counter. Long comments record the races this guards against. resetCircuitState returns the engine to boot.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Pending : bracket opens
Pending --> Running : previous epoch done
Running --> Idle : gate released
```

## Sinks, relays and row resolution
Lines: 827-900
setLiveBroadcastSink stores one sink and publishLiveItem calls it and every live subscriber. setHostDispatchSink stores the host-dispatch sink. runDeferredOutcome runs a follow-on call outcome as its own dispatch and, when it finishes, hands the result to the sink only if the browser runs that trait. browserDispatchItem shapes it for the asking tab using the kernel's client view and completion payload; a destructuring rest pattern drops the held payload.

queueTickRelay asks the kernel to coalesce a tick-stamped dispatch and how long to wait, starts a timer with setTimeout, and calls unref so a Node process is never held open by it. flushTickRelay publishes the kernel's coalesced items to peers. resolveRows finds the orbital that owns the entity and asks the kernel to resolve the row set reference for the session identity, throwing when no orbital declares the entity.

## Orbital lookup, service ports and dispatch
Lines: 901-1100
resolveRegisteredOrbital looks in the map, waits for an in-flight registration epoch when the lookup misses, and finally tries to load a lazy orbital. loadLazyOrbital reads the lazy program file named by the first matching lazy page, checks it contains the orbital, and registers each orbital in it. listExternalInputs reads the kernel's declared external inputs.

servicePorts returns the ServiceHostPorts lent to a call-service provider: the caller, a message callback with a default no-op, the declared inputs, readable entities, a dispatchInput that first runs an optional reentry assertion, a read that applies the entity read policy for the user, and routes for dispatch, inbound delivery and row resolution. Default parameter values and optional chaining keep the signature small.

dispatchEventRequest answers an event request with an outcome union: a not-found for an unknown orbital with status 404, a missing trait error for input requests, a locale refusal, or an ok response. It collects stream items when asked and converts the response with the kernel's client view in wire mode. dispatchExternalInput delegates to dispatchDeclaredInput in shell-runtime, which refuses anything that is not a declared input. refuseInboundOnly builds a failed response for hook-only events. deliverInbound delegates to dispatchInbound with a secret store reader.

## Processing an event
Lines: 1101-1237
processOrbitalEvent is the main entry for one event. A try block wraps the whole body, so any throw becomes a normal failure response instead of an unhandled rejection. It wires program handlers, looks up the orbital, evaluates it, and queues a tick relay when the request carries a tick and a sink exists. The catch clause logs and returns a failure shape.

evaluateForOrbital emits debug logs, some through lazy closures so the work is skipped when the channel is off, and reads the payload row with typeof checks and one cast to an EventPayload type. It then calls evaluateOnKernel from shell-runtime with the engine, orbital name and an optional stream callback that forwards event and effect items, and publishes the response. publishKernelResponse emits each event on the bus with a route key, relays persist successes to peers after removing the persistSuccess mark with destructuring, and pushes events and client effects to the stream. A readonly field inFlightCalls holds the shared InFlightCalls object.

```mermaid
sequenceDiagram
Client->>Runtime: processOrbitalEvent
Runtime->>Runtime: resolveRegisteredOrbital
Runtime->>Kernel: evaluateOnKernel
Kernel->>Runtime: EventResponse
Runtime->>Client: response and pushes
```

## Direct API and how the crate uses it
Lines: 1238-1298
getEventBus returns the bus. getState reads each trait's current state from the kernel and builds TraitState records, treating an empty state as absent. listOrbitals and hasOrbital read the map. The file ends with a comment saying parseListenSource moved to a routing module elsewhere.

The package index re-exports this file, and tsup builds it as its own entry. Servers and playgrounds in other packages construct the class, register programs, dispatch events and attach the live sinks. The kernel engine, event bus and ports it uses are defined in shell-runtime and core.
