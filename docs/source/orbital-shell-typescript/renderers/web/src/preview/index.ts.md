## What this file is for
Lines: 1-9
This file is the public entry of the renderer's runtime module. Its header says it provides client-side runtime components for rendering Orbital schemas: trait state machines, slot management and pattern rendering. It holds no logic of its own, only re-exports.

## Hooks, providers and slot types
Lines: 10-30
The first re-export forwards useTraitStateMachine with its options and result types. The next block forwards EntitySchemaProvider, the hooks useEntitySchema and useEntitySchemaOptional and the context types. A comment says the runtime now writes directly to useUISlots, and that the earlier mirror layer was removed. The slot pattern entry and source types are re-exported with export type, which is erased at compile time. wrapCallbackForEvent comes from the lib shim, and its comment explains it keeps the named-argument to object-payload shape the same on the runtime path and in the generated code.

```mermaid
flowchart LR
A[index.ts] --> B[useTraitStateMachine]
A --> C[EntitySchemaProvider]
A --> D[wrapCallbackForEvent]
```

## Preview, manifest and bridge
Lines: 32-45
OrbPreview and OrbPreviewProps come from OrbPreview.tsx. The slot-host manifest exports assertUniqueSlotsPerHost and the types SlotHostRegion and SlotHostManifest, which let a host describe its regions as data and which mirror the fallback and mode contract of a slot component. The server bridge exports ServerBridgeProvider, useServerBridge and the context, transport and token provider types. The mix of value and type exports in one statement is allowed, with the inline type keyword marking the erased ones.

## Perf exports and how the crate uses it
Lines: 47-58
The last block forwards the performance instrumentation from lib/perf.ts: PERF_NAMESPACE, perfStart, perfEnd, perfTime, profilerOnRender, usePerfBuffer, clearPerf and the PerfEntry type. A comment says it is gated behind a logger namespace and that production strips the work. Hosts and packages that embed the renderer import from this entry instead of reaching into individual files.

```mermaid
flowchart LR
A[perf.ts] --> B[index.ts]
C[OrbPreview] --> B
D[ServerBridge] --> B
B --> E[host imports]
```
