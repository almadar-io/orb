## What this file is for
Lines: 1-20
This file builds an in-process transport over a local store. The header says every request runs on a kernel opened over that store and this host answers its I/O; the offline preview and the browser-stored side of a residence-routed host both use it. It imports types from core, values such as inlineTraitRefs and storesRowsInBrowser, the engine, host, os-port, secret-ports and wire types, the in-process transport factory, the in-flight call registry, the default call service and routeByEntity. A constant LOCAL_CLIENT names the one client a local kernel serves.

## Options and persistence routing
Lines: 22-49
LocalKernelOptions is an interface that bundles the kernel module, the schema, the persistence adapter and optional ports: callService, servicePorts, deferCallOutcome, pageFacts, hostActions, secretPorts, onDevice, tabs, os and gpu. Several types are borrowed with indexed access such as KernelHostPorts followed by a key in brackets, so the option types cannot drift from the host's.

localStorePersistence takes the schema, a browser store and a memory store. It collects the names of browser-stored entities into a Set by flat-mapping each orbital's inline entities and filtering with storesRowsInBrowser, then returns routeByEntity, which sends those entities to the store and the others to memory.

## Opening the kernel
Lines: 51-81
openLocalKernel opens a KernelEngine with the schema after inlineTraitRefs, and a ports object. It uses the given call service or the default one and gives the program-effect port as a function returning undefined. The default servicePorts lends the running app to a provider with inputs, readableEntities, a dispatchInput that rejects, and a read that applies the kernel's read rule through engine.readRows. Optional ports are added with conditional spreads, so a missing option adds no key. The arrow function refers to engine before the declaration finishes, which works because it runs only later.

Finally it mounts every trait for the single local client, so ticks the client asks for belong to traits it mounted.

```mermaid
flowchart LR
A[LocalKernelOptions] --> B[openLocalKernel]
B --> C[KernelEngine]
D[localStorePersistence] --> A
```

## The transport
Lines: 83-115
LocalStoreTransportOptions takes a kernel engine or a promise of one, an optional schema and an optional locale function. createLocalStoreTransport returns createInProcessTransport with an async function that awaits the engine and runs evaluateOnKernel, using the request's locale or the page's. It sets carriesCircuitState to false and, when a schema is given, adds a resolveRows function.

resolveOn adapts the options to a resolver, and resolveLocalRows asks the engine which orbital owns the entity, rejects when none does, and resolves the rows on the kernel, which applies the session identity's read rule while the host answers its row reads.

```mermaid
sequenceDiagram
Client->>Transport: request
Transport->>evaluateOnKernel: orbital request
evaluateOnKernel->>KernelEngine: evaluate
KernelEngine->>Transport: response
```

## How the crate uses it
Lines: 115-115
The package index re-exports it. The offline preview and the browser side of a residence-routed host, defined elsewhere, use these functions; the residence transport file beside it routes between this transport and a remote one.
