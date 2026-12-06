# core

This folder is the foundation of the web renderer: the smallest UI atoms, the hooks and helpers every component uses, and the providers for the event bus, theme, navigation and trait scope. It also holds the message catalogs for English, Arabic and Slovenian. The higher component tiers in [`components/`](../components/index.md) are built on it.

## Where it sits

```mermaid
flowchart LR
  atoms[core/atoms]
  hooks[core/hooks]
  lib[core/lib]
  prov[core/providers]
  comp[src/components]
  lib --> atoms
  hooks --> atoms
  prov --> hooks
  atoms --> comp
```

Arrows point from a thing to the things that use it. Atoms import helpers from `core/lib` (such as `cn` and `domPassthrough`), hooks such as `useEventBus`, and the providers behind them. [`components/`](../components/index.md) imports atoms, hooks and providers from here. The folder is part of the [`src`](../index.md) tree. [`index.ts`](index.ts.md) is the barrel that re-exports atoms, the svg atoms, hooks, lib, providers and locales.

## What it does, in plain terms

Every interactive component in the renderer gets its tools here. `useEventBus` emits and receives events, `useTranslate` gives translated text, a locale and a text direction, and `ThemeContext` combines the design theme with light or dark mode. The helpers in `lib/` do the shared small jobs: merge class names, format values, resolve icons, decide what a link click does, track which traits are on screen.

The atoms are the base of the UI: Box, Stack, Button, Input, Typography, Icon, Card and about fifty more.

## Key concepts

- **Atom.** The smallest kind of UI part, such as Badge or Switch. [`atoms/`](atoms/index.md) has the full set.
- **Event bus.** The page-scoped bus provided by `EventBusProvider`. Components emit and listen through `useEventBus`; the trait state machine subscribes on the same bus.
- **Trait scope.** `TraitScopeProvider` wraps a trait's output with its owning orbital and trait names, so a bare `UI:X` event can be qualified.
- **Theme.** `ThemeContext` merges design theme and color mode into one `data-theme` value. `builtInThemes.ts` is generated.
- **Nav stack.** The client-side trail that detail breadcrumbs and navigate-back read. The pure rules are in `lib/navStack.ts`; state is in `NavStackContext`.
- **Locales.** `coreMessages` holds English, Arabic and Slovenian catalogs; Arabic is right to left.

## How the code is organised

| Path | What it holds |
|---|---|
| [`atoms/`](atoms/index.md) | About 50 atoms and a `svg/` family of 12 drawing atoms. |
| `hooks/` | 11 hooks: [useEventBus](hooks/useEventBus.ts.md), [useTranslate](hooks/useTranslate.ts.md), [useDialogBehavior](hooks/useDialogBehavior.ts.md), [useMediaQuery](hooks/useMediaQuery.ts.md), [useInfiniteScroll](hooks/useInfiniteScroll.ts.md) and others. |
| [`lib/`](lib/index.md) | 19 helpers: [cn](lib/cn.ts.md), [format](lib/format.ts.md), [iconFamily](lib/iconFamily.tsx.md), [navStack](lib/navStack.ts.md), [followHref](lib/followHref.ts.md). |
| `providers/` | [EventBusProvider](providers/EventBusProvider.tsx.md), [ThemeContext](providers/ThemeContext.tsx.md), [NavStackContext](providers/NavStackContext.tsx.md), [TraitScopeProvider](providers/TraitScopeProvider.tsx.md), [SurfaceContext](providers/SurfaceContext.tsx.md), [navigation](providers/navigation.tsx.md), generated [builtInThemes](providers/builtInThemes.ts.md). |
| `locales/`, `types/` | The [locale loader](locales/index.ts.md) with its three JSON catalogs, and the renderer's [event bus types](types/event-bus-types.ts.md). |
| [`index.ts`](index.ts.md) | The barrel. |

## Reading order

1. [`index.ts`](index.ts.md), for the whole surface.
2. [`atoms/index.md`](atoms/index.md), then [`atoms/Box.tsx`](atoms/Box.tsx.md), the layout primitive.
3. [`hooks/useEventBus.ts`](hooks/useEventBus.ts.md) with [`providers/EventBusProvider.tsx`](providers/EventBusProvider.tsx.md), for how events move.
4. [`providers/TraitScopeProvider.tsx`](providers/TraitScopeProvider.tsx.md), for how events are scoped.
5. [`providers/ThemeContext.tsx`](providers/ThemeContext.tsx.md), for theming.
6. [`lib/index.md`](lib/index.md), for the shared helpers.

## For contributors

**One owner per job.** Value formatting is owned by `lib/format.ts`, class merging by `cn`, icon resolution by `iconFamily`, reduced-motion by `usePrefersReducedMotion`. Reuse them, do not copy.

**Event types come from core.** The bus envelope belongs to `@almadar/core`; `types/event-bus-types.ts` is only the renderer's view of it.

**Generated and catalog files.** `providers/builtInThemes.ts` is generated and must not be edited by hand. Locale JSON files carry metadata keys that start with a dollar sign.

**Tests.** `atoms/`, `hooks/`, `lib/` and `providers/` each have an `__tests__` folder. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
