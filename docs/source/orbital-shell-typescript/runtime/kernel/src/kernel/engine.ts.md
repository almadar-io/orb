## What this file is for
Lines: 1-68
This file defines KernelEngine, the TypeScript host's wrapper around the Rust kernel compiled to WebAssembly. The header says the kernel decides every execution step and this host only answers the I/O it asks for; the continuation of a stopped dispatch never leaves the wasm instance.

The imports bring in many schemas and types from the core package, the LaneHeldByParkedDispatch error, the decoders and the host answer function. Zod-style schemas such as ExternalInputSchema have a parse method that checks an unknown value and returns a typed one. Local types follow: KernelStreamItem uses Extract to pick the event and effect members of a union, Running pairs a progress value with an optional stream, and Turn describes queued work with a ran callback and a failed callback.

PROGRAM_SURFACE is an object with a parse method that just returns its input typed as ProgramSurface. declaredEntityTypes flattens each orbital's entity and auxiliary entities into names, skipping references.

contractAnswers takes a generic function type ContractAsk and returns an object with methods such as findExternalInput, findInbound, inboundPayload, inboundAnswer, credentialUnset and dispatchFailed. Each builds a query object with a kind field and asks the kernel, which gives one source for the answers whether or not a program is loaded. ProgramlessContract is its return type.

## Building and forking an engine
Lines: 69-160
KernelEngine holds the wasm server handle, a map of waiting turns and flags for the tick relay and statefulness. The constructor uses many parameter properties. It installs the evaluator in the core package, then rebuilds its ports with spread syntax, adding substrate and call completion functions that call the kernel and parse its JSON, and, when a gpu port exists, a heldGpu answerer. It takes the handle from a provided one, a fork of another, or a freshly opened server, then declares capabilities.

fork gives a kernel on the same program with every trait at its initial state, which a stateless host uses per request. forkProgram does the same for a different program and merges entity types. openServer creates the wasm Server and installs the gpu answerer. declare tells the kernel the persistence capabilities for each entity type. withoutProgram and open are static factories. reset frees the handle and opens a new one, restoring the tick interval, stateful flag and managed program.

```mermaid
flowchart LR
A[open] --> B[KernelEngine]
B --> C[fork]
B --> D[forkProgram]
B --> E[reset]
```

## Clients, ticks and views
Lines: 161-246
mountClient, unmountClient and releaseClient tell the kernel which client mounted which traits, passing lists as JSON text. setStateful marks that this host holds circuit state. declaresTicks says whether the program has any tick, so the host runs a timer only then. relayTick, setTickRelayInterval and flushTickRelay manage the coalesced peer relay, validating the flushed items with a schema array. tickPass, tickPause, tickResume and tickPaused drive the kernel's tick clock.

bootMounts and routeMounts return validated mount seeds. clientView, browserRuns and browserCompletionPayload ask what a browser is told or runs. The comments cite rules EXEC-ENDPOINT-3, EXEC-DIST-8, EXEC-STORE-4 and EXEC-QUEUE-10. dispose frees the handle.

```mermaid
stateDiagram-v2
Open --> Running : evaluate
Running --> Open : done
Open --> Fresh : reset
```

## The contract queries
Lines: 252-380
A private answers field wires contractAnswers to the private contract method, which sends a JSON query to the kernel, parses the reply and validates it with a schema. Public methods are thin wrappers: externalInputs, programSurface, readableEntities, findExternalInput, findInputByAddress, payloadJsonSchema, payloadIssues, findInbound, inboundOnly, inboundPayload, inboundAnswer, credentialUnset, dispatchFailed, identityEntity, entityOwnerOrbital and readRows. The idea is that the host asks and the kernel decides; for example readRows narrows rows by the entity's declared read rule, evaluated in the kernel.

The remaining methods forward to the handle: liveItemDelivered, osAllows, serverHandle, egressAllows, setOsAnchors, osResolveArgs, tlsComplete, openSessionStream, closeSessionStream and stateOf.

## Answering the kernel
Lines: 386-479
resolveRows is an async method. It starts a resolution, then loops while the status is await: it answers every pending request in parallel with Promise.all and answerRequest, abandons the flight if any answer throws, and resumes with the replies.

evaluate is the main entry. It starts a dispatch on the orbital, and while the status is await it answers the requests the same way, with an assertReentry closure that throws LaneHeldByParkedDispatch if the dispatch still holds the lane. A finally block runs queued work. When the scope has an onStream callback it replays the stream items and sends a complete item.

ran decodes the kernel's answer. When it is queued it makes a Promise whose resolve and reject functions are stored in the turns map by ticket, and schedules runQueued with queueMicrotask. running builds a Running value. runQueued loops with for with no condition, asking the kernel for the next ready ticket until it answers null, and settles each waiting turn, throwing when the kernel names a ticket nothing waits on.

```mermaid
sequenceDiagram
Host->>KernelEngine: evaluate
KernelEngine->>Kernel: start
Kernel->>KernelEngine: await requests
KernelEngine->>Host: answerRequest
KernelEngine->>Kernel: resume
Kernel->>KernelEngine: done response
```

## Request shaping and the entry function
Lines: 480-536
KernelEvaluation is an interface with an engine, an orbital and an optional stream callback. kernelRequest rewrites a request: it takes out the activeTraits sidecar, promotes the targetTrait sidecar to a field, adds the locale, and uses object rest and spread to do so without mutation. withOriginClient stamps the requesting client id on each emitted event's source, so a client-driven cascade differs from a headless one.

evaluateOnKernel is the exported function: it runs the engine's evaluate with a scope built by conditional spreads, wraps the stream callback to stamp the origin client, and stamps the final response. The package index re-exports this file, and the host file, defined elsewhere, supplies the ports.
