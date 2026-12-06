# renderers/web/src

This is the source folder of `@almadar/shell-web`, the React renderer that paints Orbital programs in a browser. A program says what to show by naming patterns, and this package holds the React component behind every pattern, the hooks and providers that connect those components to the running kernel, and the small helpers the components share.

## Where it sits

```mermaid
flowchart LR
  rt[shell-runtime]
  br[shell-browser]
  src[renderers/web/src]
  apps[web apps and sites]
  rt --> src
  br --> src
  src --> apps
```

Arrows point from a package to the code that uses it. This folder re-exports a lot of `shell-runtime` and `shell-browser` (kernel, host, key-value storage, auth, page facts) under its own paths, adds browser defaults on top, and is itself consumed by web apps. The package is one part of [orbital-shell-typescript](../../../index.md).

## What it does, in plain terms

A page in a running program is a tree of pattern descriptions. This package turns that tree into React. The kernel runs the state machines and decides what to draw. The renderer only paints it and passes user input back as events.

The folder is split by role. `components/` holds the visible parts. `core/` holds the smallest atoms and the theme, event bus and navigation providers they need. `hooks/`, `providers/` and `lib/` hold the wiring: how a circuit is mounted in a browser, how slots are filled, how rows and bindings are resolved. `kernel/`, `auth/`, `storage/` and `effects/` give the web package its own names for pieces that live in the shared runtime.

## Key concepts

- **Barrel.** A file that only re-exports names, such as [`index.ts`](index.ts.md) here, so a consumer imports from one path.
- **Pattern.** A named UI building block. Each pattern maps to a React component; the list is generated in the organisms folder.
- **Slot.** A named region of the screen (main, sidebar, modal, drawer, toast and others) that a trait fills with a `render-ui` effect. See [`runtime/ui/slots.ts`](runtime/ui/slots.ts.md).
- **Circuit.** The kernel and store that run one page's traits in the browser, built in [`hooks/circuit/`](hooks/circuit/useCircuitKernel.ts.md).
- **Tick driver.** The loop that asks the kernel for a frame on every animation frame: [`kernel/tick-driver.ts`](kernel/tick-driver.ts.md).
- **Host ask.** A request from the kernel for something only the browser can do: sign-in, file picker, microphone, push, audio. Browser answers live in `lib/` and `providers/`.
- **Dual execution.** The Builder preview and compiled shells run the same rendering code, described in [`types/renderer-types.ts`](types/renderer-types.ts.md).

## How the code is organised

| Folder or file | What it holds |
|---|---|
| [`index.ts`](index.ts.md) | Package entry: shared runtime names plus the local kernel, effects and runtime pieces. |
| [`components/`](components/index.md) | Every pattern component: avl, core, game, learning. |
| [`core/`](core/index.md) | Core atoms, hooks, lib helpers, providers, locales. |
| [`hooks/`](hooks/index.md) | React hooks, with the circuit hooks in `hooks/circuit/`. |
| [`providers/`](providers/index.md) | React providers and contexts, including `OrbitalProvider`. |
| [`lib/`](lib/index.md) | Non-React helpers and registries: AVL layout, drawables, host asks, sprites. |
| `kernel/` | Browser wrappers: [engine](kernel/engine.ts.md), [host](kernel/host.ts.md), [tick driver](kernel/tick-driver.ts.md), [os-fetch-port](kernel/os-fetch-port.ts.md), [kv-web](kernel/kv-web.ts.md). |
| `runtime/` | [`runtime/ui/`](runtime/ui/index.ts.md) is the renderer-agnostic slot contract; [`runtime/evaluation/`](runtime/evaluation/browser-store-transport.ts.md) holds the browser row store transports. |
| `preview/` | [`OrbPreview`](preview/OrbPreview.tsx.md), the live preview of a schema, and its fit and locale helpers. |
| `renderer/`, `types/`, `context/` | The shared [renderer barrel](renderer/index.ts.md), type-only modules, and a [context barrel](context/index.ts.md). |
| `auth/`, `storage/`, `effects/` | [React auth](auth/react/index.tsx.md) plus pass-throughs to shell-browser and on-device model [handlers](effects/on-device-handlers.ts.md). |
| [`avl/`](avl/index.ts.md), [`ssr/`](ssr/index.ts.md) | Public entry for the AVL diagrams, and the server-render safe subset. |
| `test-support/` | Helpers for tests that run the kernel: [kernel-engine](test-support/kernel-engine.ts.md), [lolo-program](test-support/lolo-program.ts.md). |

## Reading order

1. [`index.ts`](index.ts.md), to see what the package exports.
2. [`kernel/tick-driver.ts`](kernel/tick-driver.ts.md), to see frames reach the page.
3. [`hooks/circuit/useCircuitKernel.ts`](hooks/circuit/useCircuitKernel.ts.md), to see how one page gets its kernel.
4. [`components/core/organisms/UISlotRenderer.tsx`](components/core/organisms/UISlotRenderer.tsx.md), the component that turns slot content into React.
5. [`providers/OrbitalProvider.tsx`](providers/OrbitalProvider.tsx.md), the wrapper that supplies every context.
6. [`components/index.md`](components/index.md), then one atom under [`core/atoms/`](core/atoms/Button.tsx.md), to see a pattern painted.

## For contributors

**Pure render.** The renderer paints what the kernel says. Components do not evaluate expressions, filter or order rows, or pick values; the lessons for `lib/render-eval.ts` and `lib/row-set-resolver.ts` show the kernel doing that work.

**Pass-through files stay thin.** Several files in `kernel/`, `auth/`, `storage/` and `effects/` are a single export line over `shell-runtime` or `shell-browser`. Change the shared package, not the re-export.

**Generated files.** `components/core/organisms/component-registry.generated.ts` and `core/providers/builtInThemes.ts` are generated and carry a do-not-edit header. Run the generators instead.

**Tests.** Component and hook tests sit in `__tests__` folders next to their code. Package-level tests are in the `test/` folder one level up. Rebuild the package with `pnpm --filter @almadar/shell-web build` before anything else reads it.
