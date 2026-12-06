# crates/runtime/src/client

This folder is the renderer-neutral client. It holds the transport that carries events to a server, the client-role kernel, the shared circuit of slots, entities and trait content that every renderer draws from, and a probe that checks a renderer without a window. Native renderers such as egui, dioxus and the terminal share it so they cannot drift apart.

## Where it sits

`client/` is a folder of [`core-runtime`](../index.md). It wraps the `RuntimeKernel` from [`kernel/`](../kernel/index.md) and uses the evaluator from `core-eval` and theme tokens from `core-base`. Native renderers and the desktop program use it. See also [`embed/`](../embed/index.md), which packages the same client role for other hosts.

```mermaid
flowchart TD
  kernel[kernel]
  bridge[bridge and http]
  kclient[client_kernel]
  core[client_core]
  probe[render_probe]
  renderers[native renderers]
  kernel --> kclient
  bridge --> kclient
  kclient --> core
  core --> probe
  core --> renderers
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

A client does not run its own state machine logic. [`client_kernel.rs`](client_kernel.rs.md) combines one in-process kernel in the Client environment with a collector for work that must go to the server and an optional bridge that posts that work and folds the answer back. [`bridge.rs`](bridge.rs.md) is the one trait for talking to a server, whatever the transport. It has two implementations: `SyncServerBridge` over HTTP for production, and `KernelBridge` in process for headless verification.

[`client_core.rs`](client_core.rs.md) keeps the non-render state every client needs: the entity cache, the index of UI slots and per-trait content, and form state. [`render_store.rs`](render_store.rs.md) remembers what each mounted trait last rendered, so a changed entity repaints only the slots that depend on it.

Renderers then use the shared helpers: reading pattern props, deciding which children come next, computing calendars and resolving theme and motion numbers.

## Key concepts

- **`ClientKernel`.** The client-role kernel with a server leg collector and an optional bridge.
- **Dispatch mode.** `HybridClientOnly`, `RuntimeOptimistic` and persisted-awaited decide whether a trait waits for the server, commits locally first or never posts.
- **`ClientCore`.** The shared client circuit, with entity cache, slot index and form state.
- **Render store.** What each mounted trait last rendered, repainted when its entity changes.
- **Render probe.** The client render contract, run with no window. It checks renderer coverage, trait bindings, entity data, game canvases and overlay slots.
- **Embed index.** An inverse index from a trait to the hosts that embed it, used to bubble a UI emit.
- **Desktop protocol.** The messages between `orb` and the separate `orb-desktop` program, so `orb` links no GUI code.

## How the code is organised

| File | What it holds |
|---|---|
| [`client_kernel.rs`](client_kernel.rs.md), [`runtime.rs`](runtime.rs.md) | The client-role kernel and a thin wrapper around `RuntimeKernel`. |
| [`bridge.rs`](bridge.rs.md), [`http.rs`](http.rs.md) | The server bridge trait and the blocking HTTP transport. |
| [`client_core.rs`](client_core.rs.md), [`render_store.rs`](render_store.rs.md), [`embed_index.rs`](embed_index.rs.md) | The shared circuit, the render store and the embed index. |
| [`helpers.rs`](helpers.rs.md), [`recurse.rs`](recurse.rs.md), [`calendar.rs`](calendar.rs.md) | Shared renderer toolbox, child recursion and calendar grids. |
| [`canvas_theme.rs`](canvas_theme.rs.md), [`motion.rs`](motion.rs.md) | Theme drawing axes and motion numbers resolved once in the core. |
| [`render_probe.rs`](render_probe.rs.md) | The window-free render contract check. |
| [`desktop_protocol.rs`](desktop_protocol.rs.md) | The protocol with `orb-desktop`. |

## Reading order

1. [`../client.rs`](../client.rs.md), for the module list.
2. [`bridge.rs`](bridge.rs.md), for how a client reaches a server.
3. [`client_kernel.rs`](client_kernel.rs.md), for the three dispatch modes.
4. [`client_core.rs`](client_core.rs.md), for the shared circuit.
5. [`render_store.rs`](render_store.rs.md), for repainting.
6. [`render_probe.rs`](render_probe.rs.md), for how a renderer is checked.

## For contributors

**One answer for every renderer.** [`helpers.rs`](helpers.rs.md), [`recurse.rs`](recurse.rs.md) and [`calendar.rs`](calendar.rs.md) exist so that egui, dioxus and the terminal compute the same result. How to draw a single pattern stays in each backend. What to draw next is decided here.

**Parity with the web.** [`canvas_theme.rs`](canvas_theme.rs.md) is the Rust twin of `resolveCanvasTheme`, and [`motion.rs`](motion.rs.md) parses CSS transforms once in the core so no shell has to. Keep both aligned with the web UI package.

**HTTP is a feature.** The blocking transport in [`http.rs`](http.rs.md) is built only with the `client-http` feature. `BridgeError` and the feed types stay available either way.

**Tests.** [`client_core/tests.rs`](client_core/tests.rs.md) and [`client_kernel/tests.rs`](client_kernel/tests.rs.md) cover this folder. Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name.
