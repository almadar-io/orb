## What this file is for
Lines: 1-72
This file defines useCircuitKernel, the one per page place where a store, a trait index and a client kernel are built. Everything else in the circuit hooks folder is a thin React layer on the three values this hook returns. The actual evaluation of events, routing by dispatch mode, posting of server legs and folding of responses live in the Rust client role kernel, loaded as WebAssembly and reached through helper libraries, not here.

The header explains the transport choice. With a persistence adapter and no transport, the hook builds an in process transport that runs a server role effect runner against that adapter, which is the offline preview. With neither, the kernel has no transport and every dispatch runs locally, posting nothing.

The long import list brings in React hooks, core types, mintUlid, the memory circuit store, the runtime transports, circuit-surface helpers, a lazy kernel client, the kernel schema helper and the translation hooks. Most are defined elsewhere.

ProgramStamp is a Pick type selecting eight fields of OrbitalSchema: the type contract and resolution fields, themes, locales, messages, grants and egress. programStamp copies those fields with conditional spreads, so an absent field stays absent and nothing is minted.

## Options and handle types
Lines: 73-125
UseCircuitKernelOptions is an interface whose members are mostly optional and documented one by one: orbitals, page or route, metadata, the stamp, a caller owned transport, a topology flag, a persistence adapter, a browser store, a call-service hook, an observer and the engine, which may be null. CircuitState is a discriminated union with pending, ready and failed members. CircuitKernelHandle lists what the hook returns: the kernel, the store, the trait index, the circuit state, the app trait names, the transport and the kernel client.

```mermaid
flowchart LR
A[orbitals] --> B[useCircuitKernel]
C[engine] --> B
B --> D[kernel]
B --> E[store]
B --> F[traitIndex]
```

## Identity helpers
Lines: 127-158
tabClientId is a module level variable, so a page that mounts several circuit kernels still has one origin identity; the server uses it to avoid echoing a persist back into a sibling kernel. getTabClientId mints a ULID on first use. NO_TRAIT_NAMES is a shared empty set.

useContentStable keeps the previous orbital array while a new array carries the same content, because a host may rebuild the array every render and that must not rebuild the circuit. It uses a ref and serialises with writeDefsJson only when a new array arrives, comparing the serialised keys.

## Building the kernel instance
Lines: 160-191
The hook throws KernelLoaderMissingError when the engine is null. It reads the ProgramKernel context. A useMemo builds a promise of a kernel instance: program encodes the definitions as bytes with TextEncoder, and make loads the WebAssembly module, constructs a Kernel with the program and the tab id, turns on host fan out, and turns on extra recording only when a verifier is attached. If a program kernel context exists, open shares one kernel across pages and registers later programs lazily; otherwise make runs directly. The promise's catch handler logs the failure.

## The page's answer
Lines: 193-227
State holds the kernel's answer tagged with the instance, page and route it answers, so a stale answer is never used for a new page. The program facts are computed from the instance and held apart, so they do not flicker while a page answer is pending. An effect waits for both promises, calls resolveCircuit, and uses a live flag so a cancelled effect cannot set state. The values current, resolved, traitIndex, appTraitNames and browserEntities are derived, and circuit is a memoised CircuitState.

## Stores and transports
Lines: 229-277
The viewer locale comes from useTranslate and useRenderI18n and lives in a ref, so a locale switch does not reopen anything. The store is created with createMemoryCircuitStore. localTransport is a useCallback building a local kernel over a store through openLocalKernel and createLocalStoreTransport. offlineTransport applies only when there is persistence and no transport. routedTransport pairs a local and a remote transport with createResidenceTransport when browser entities exist. The result is wrapped by recordingTransport for verification.

## Topology, client and stamping
Lines: 279-342
topology is a promise whose resolver is stored in a variable, so an effect can settle it when the transport's registration confirms. The locale is pushed into the kernel with setViewerLocale. An optional gpu promise and a kv store descriptor are passed with conditional spreads into createLazyKernelClient, which makes the client. Finally a wrapper kernel stamps the tab client id and locale onto every dispatch request that lacks them, using a generic helper constrained by an object type with optional fields, and forwards the other methods unchanged.

```mermaid
sequenceDiagram
participant C as Caller
participant W as stamped kernel
participant K as lazy kernel client
C->>W: dispatch request
W->>K: request with clientId and locale
K-->>C: outcome
```

The bus ingress hook and the page composer, defined elsewhere in this folder, consume the returned handle.
