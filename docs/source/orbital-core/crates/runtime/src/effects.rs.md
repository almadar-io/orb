## What this file is for
Lines: 1-22

This file is the module root of the effects layer in the runtime crate. It does very little by itself. It declares four submodules, executor, frame_delta, live_push and response, and then re-exports a large set of names so that the rest of the crate and outside code can reach them through one path, written as effects followed by the name.

The first group of re-exports comes from the base crate and not from a submodule. ClientEffect and NavigateOptions describe what an effect asks a client to do. EffectRow, EffectRowBuilder, EffectSite, EffectUse and TICKS_KIND describe rows of effects. The emit contract items such as failure_payload, message_payload and success_payload describe the payloads that effects produce. Each of those is defined elsewhere, in orbital_core_base, and this file only makes them visible here.

The second group lifts items from the submodules. From executor come the handler traits and types such as EffectExecutor, FetchHandler, FetchPage, PersistenceHandler, ServiceHandler, InMemoryPersistence and SubstrateFailure. From live_push come HostDispatch, LiveTarget and friends. From frame_delta come FrameDelta, FrameOp and related types. From response come EventRequest, EventResponse, TransitionHop and many more.

The last groups re-export from the base crate again: bus event types, the runs_on module with Residence and RunsOn, and effect_types with Effect, EffectOutcome, EffectResult and PersistOperation.

```mermaid
flowchart LR
A[effects] --> B[executor]
A --> C[response]
A --> D[live_push]
A --> E[frame_delta]
A --> F[orbital_core_base]
```

## The idea it shows
Lines: 1-22

The language idea is modules and visibility. A pub mod line makes a submodule reachable, and a pub use line copies a name into this module's namespace. The result is a facade: users import from effects without knowing which file defines each type, and the file layout can change without breaking them. Re-exporting names from another crate with pub use also lets this crate present one vocabulary of effects, even though some of the types live upstream.

The crate's other modules use this file as the front door to the effect system. Code that dispatches events imports EventRequest and EventResponse, hosts implement the handler traits that executor defines, and the kernel's step code uses Effect and EffectResult from the base crate through this path. The definitions are in the submodules and in orbital_core_base, so this file has no logic of its own to cover.
