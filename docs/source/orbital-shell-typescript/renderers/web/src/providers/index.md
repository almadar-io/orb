# providers

React providers and contexts for the web renderer. They carry what a rendered program needs from above: the kernel engine, entity bindings, the UI slot manager, the current user, page access, themes, audio and selection. `OrbitalProvider` wraps them all into one component that both the Builder preview and compiled shells use.

## Where it sits

```mermaid
flowchart LR
  core[src/core providers]
  prov[providers]
  hooks[src/hooks]
  comp[src/components]
  prev[preview OrbPreview]
  core --> prov
  prov --> hooks
  prov --> comp
  prov --> prev
```

Arrows point from a thing to the things that use it. The event bus, theme and navigation providers live in [`core/providers`](../core/providers/EventBusProvider.tsx.md) and are combined with the ones here. Hooks and components read these contexts, and [`OrbPreview`](../preview/OrbPreview.tsx.md) mounts the providers around a previewed program. Some providers also use hooks: for example `UISlotContext` supplies the slot manager built in [`hooks/useUISlots.ts`](../hooks/useUISlots.ts.md). The folder is part of the [`src`](../index.md) tree; [`context/index.ts`](../context/index.ts.md) re-exports many of these names.

## What it does, in plain terms

Each file is one context or one provider and says what it supplies. `KernelEngineContext` supplies the WebAssembly kernel to every circuit. `EntityBindingContext` supplies the live per-trait snapshots that render bindings resolve against. `PageAccessHost` enforces a page's declared access at its boundary: an authenticated page mounts its trait circuit only once the host's auth provider confirms the user. `OrbitalThemeProvider` applies the theme declared on an orbital as CSS variables.

`OrbitalProvider` is the single wrapper. It combines the theme and color mode, a page-scoped event bus and selected-entity tracking, so that one element gives a tree everything it needs.

## Key concepts

- **Kernel engine.** The value supplied by `KernelEngineProvider`, built in `kernel-engine.ts`, kept apart from the React context so a module that only needs the type does not import React.
- **Slot context.** `UISlotContext` provides the slot manager; `RenderSlotContext` records which slot the current subtree renders into (default `main`).
- **Page access.** Declared access enforced at the page boundary by `PageAccessHost`.
- **User context.** Provides the current user so `@user` bindings in expressions can drive role-based UI.
- **Verification provider.** Connects the verification registry to the event bus by watching trait dispatch and event lifecycle events.
- **Arbitrary class compiler.** Compiles arbitrary-value Tailwind classes such as `w-[243px]` at runtime, because classes that exist only as schema data were never seen by the build.
- **Audio scheduler.** The browser host's answer to the `audio/schedule` and `audio/clock` asks, built on Web Audio.

## How the code is organised

| Group | Files |
|---|---|
| Wrapper | [OrbitalProvider](OrbitalProvider.tsx.md), [OrbitalThemeProvider](OrbitalThemeProvider.tsx.md), [DesignThemeContext](DesignThemeContext.tsx.md) (deprecated) |
| Kernel and data | [KernelEngineContext](KernelEngineContext.tsx.md), [kernel-engine](kernel-engine.ts.md), [EntityBindingContext](EntityBindingContext.tsx.md), [EntitySchemaContext](EntitySchemaContext.tsx.md), [RowSetResolverContext](RowSetResolverContext.tsx.md), [ServerBridge](ServerBridge.tsx.md), [AwaitingSkeletonContext](AwaitingSkeletonContext.tsx.md) |
| Slots and pages | [UISlotContext](UISlotContext.tsx.md), [RenderSlotContext](RenderSlotContext.tsx.md), [CurrentPagePathContext](CurrentPagePathContext.tsx.md), [PageAccessHost](PageAccessHost.tsx.md) |
| User and input | [UserContext](UserContext.tsx.md), [SelectionProvider](SelectionProvider.tsx.md), [EditorFocusContext](EditorFocusContext.tsx.md) |
| Audio and styling | [GameAudioProvider](GameAudioProvider.tsx.md), [audio-scheduler](audio-scheduler.ts.md), [ArbitraryClassCompiler](ArbitraryClassCompiler.tsx.md) |
| Verification | [VerificationProvider](VerificationProvider.tsx.md) |
| Barrel | [index.ts](index.ts.md) |

## Reading order

1. [`OrbitalProvider.tsx`](OrbitalProvider.tsx.md), for what a tree needs.
2. [`KernelEngineContext.tsx`](KernelEngineContext.tsx.md), then [`kernel-engine.ts`](kernel-engine.ts.md), for how the kernel is supplied.
3. [`UISlotContext.tsx`](UISlotContext.tsx.md), for slots.
4. [`EntityBindingContext.tsx`](EntityBindingContext.tsx.md), for binding snapshots.
5. [`PageAccessHost.tsx`](PageAccessHost.tsx.md), for page access.
6. [`SelectionProvider.tsx`](SelectionProvider.tsx.md), for selection kept apart from the bus.

## For contributors

**Declared access stays declared.** `PageAccessHost` enforces the access a page states; it does not add rules of its own. UI visibility changes only because a `.lolo` line says so.

**Keep the bus pure.** `SelectionProvider` exists so the event bus stays publish and subscribe only. Put new state in a provider of its own.

**Deprecated files.** `DesignThemeContext` is a compatibility layer; use the unified `ThemeProvider` in `core/providers`.

**Tests.** The `__tests__` folder here covers the providers. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
