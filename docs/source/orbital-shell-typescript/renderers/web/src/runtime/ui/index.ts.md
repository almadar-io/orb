## What this file is for
Lines: 1-11

This barrel is the entry of the renderer-agnostic UI contract. The header says any UI library that renders orbital schemas depends on this surface and implements the framework-specific parts, such as the component registry, slot state binding and event wiring. The file has no logic.

## Slots, callbacks and trait helpers
Lines: 12-39

The first group re-exports the slot contract types SlotContent, SlotSource, SlotManager and MultiSourceSlotManager with export type, and then the values createSlotSetter, aggregateSlotContent, assertIsSlotManager, assertIsMultiSourceSlotManager and validateSlotContent, all from the slots file. Splitting type and value exports keeps the types erasable. Next come wrapCallbackForEvent for callback props bound to events, then buildOrbitalsByTrait with the ResolvedPageTraits type, a mapping from trait to orbital used for qualified bus keys, and collectEmbeddedTraits for the at-trait static analysis.

```mermaid
flowchart LR
A[ui index] --> B[slots]
A --> C[wrapCallbackForEvent]
A --> D[orbitalsByTrait]
A --> E[embedded-traits]
A --> F[3 more modules]
```

## Perf, errors and verification
Lines: 41-72

The perf group exports PERF_NAMESPACE, perfStart, perfEnd, perfTime, perfTimeAsync, perfGauge, clearPerf, pushPerfEntry and perfStore, and the types PerfEntry, PerfDetail and PerfDetailValue. The comment calls them framework-free ring and timing primitives. The contract enforcement group exports RendererContractViolationError and the SlotContentValidationError type. The last group exports ensureVerificationApi, getOrbitalVerification, bindEventBus, bindTraitStateGetter and the VerificationBus type. The comment says every UI library fills the same window verification point through these helpers, so the Playwright verifiers stay blind to which renderer is in use.

The runtime index forwards all of this with a star export, and the React providers build on these contracts. The implementations are in the files named by each export.
