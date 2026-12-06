## What this file is for
Lines: 1-8
This file is the React layer over the renderer-agnostic performance ring. Its header says the timing primitives now live in the runtime's ui perf module, and this file re-exports them and adds hooks. It imports useSyncExternalStore and the ProfilerOnRenderCallback type from React.

## Importing and re-exporting
Lines: 9-33
The import list pulls PERF_NAMESPACE, perfStart, perfEnd, perfTime, perfTimeAsync, perfGauge, clearPerf, pushPerfEntry, perfStore and the type PerfEntry from the sibling runtime module. The export block then forwards all but pushPerfEntry and perfStore, so callers get one import path. Re-exporting a name you have imported is how a module becomes a façade. What each primitive measures is defined in the runtime module, not here.

```mermaid
flowchart LR
A[runtime perf] --> B[perf.ts]
B --> C[perfStart and perfEnd]
B --> D[usePerfBuffer]
B --> E[profilerOnRender]
```

## usePerfBuffer
Lines: 35-40
usePerfBuffer is a React hook that returns the current ring snapshot as a readonly array of PerfEntry. It calls useSyncExternalStore with the store's subscribe and getSnapshot functions, and getSnapshot appears a second time as the server snapshot. useSyncExternalStore is React's way to read an external mutable store without tearing: it re-renders when the store notifies subscribers.

## profilerOnRender
Lines: 42-59
profilerOnRender is a constant typed as ProfilerOnRenderCallback, which React calls after each commit of a wrapped subtree. The callback receives the id, phase, actual and base durations, a start time and a commit time. The unused start time is named with a leading underscore. It pushes an entry whose name joins profiler, the id and the phase, with the actual duration, the commit time and the base duration as detail. Dashboards and debug panels elsewhere read the ring through usePerfBuffer, and those components are defined elsewhere.
