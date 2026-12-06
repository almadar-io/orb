## What this file is for
Lines: 1-22
This file defines the context that carries live per-trait binding snapshots, which the renderer resolves render binding markers against. The header explains that the interpreted path's executor carries entity-dependent render-ui leaves into slot content as markers instead of resolving them at flush time. useEntityBindingSnapshot bridges the owning trait's live entity store into React through useSyncExternalStore, so marked props re-evaluate on every committed write, the same model the compiled shell uses. The context is owned by useTraitStateMachine and provided by OrbPreview's TraitInitializer. It imports React context tools and the EntityRow and TraitConfig types from core.

## EntityBindingSource and the context
Lines: 24-43
EntityBindingSource is an interface with four members. getEntitySnapshot returns the current entity of a trait, reading the shared store for shared-entity traits. getConfig returns the merged render-time config, with declared defaults overridden by resolved and then call-site values. getState returns the state machine's current state, used as the context for the state binding in marked expressions. subscribe adds a callback for a trait's commits and returns an unsubscribe function. The doc comment says snapshots are cached objects with a new reference only when the entity changed, which is the contract of useSyncExternalStore. The context defaults to null. EMPTY_ENTITY and NOOP_SUBSCRIBE are constants used when there is no source.

```mermaid
classDiagram
EntityBindingSource --> EntityRow : getEntitySnapshot
EntityBindingSource --> TraitConfig : getConfig
```

## useEntityBindingSnapshot
Lines: 45-70
The hook takes an optional trait name and returns an object with the entity, the config and the state. It reads the context. When a source and a trait name both exist, it subscribes through useSyncExternalStore with the source's subscribe and reads the entity snapshot. Otherwise it subscribes with the no-op and returns the empty entity, so it never re-renders, and markers resolve as they would have against an empty entity. The config and state are read on every render, since the comment says the kernel client holds one config object per trait until the viewer changes. A missing source gives an empty state string.

## How the crate uses it
Lines: 69-70
The slot content renderer, in UISlotRenderer, calls the hook with the owning trait and passes the result to resolveRenderBindingMarkers in resolve-render-bindings.ts. OrbPreview's TraitInitializer provides the source it receives from useTraitStateMachine.

```mermaid
sequenceDiagram
participant Trait as useTraitStateMachine
participant Ctx as EntityBindingContext
participant Slot as SlotContentRenderer
Trait->>Ctx: provide source
Slot->>Ctx: useEntityBindingSnapshot trait
Ctx-->>Slot: entity, config, state
Slot->>Slot: resolve markers
```
