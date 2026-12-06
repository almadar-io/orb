# orbital-shell-rust

orbital-shell-rust runs Orbital programs natively, with no browser involved. It holds the native program host behind `orb run` and every CLI program, a desktop window drawn with Dioxus, a terminal UI drawn with ratatui, and a generator that writes a standalone Rust project from a program. It is the only shell `orb` links directly, because `orb` itself runs `.lolo` programs on this host.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  rust[orbital-shell-rust]
  cli[orbital-cli]
  mobile[native GPU apps on android · ios]
  core --> rust
  canvas --> rust
  rust --> cli
  rust --> mobile
```

Arrows point from a crate to the crates that use it. The shell depends on the core layers for the kernel and on orbital-canvas for drawing canvases. orbital-cli links it for the native host. The Dioxus renderer is also the renderer the Android and iOS shells use for their native GPU variant.

## What it does, in plain terms

The shell has three jobs.

1. **Host programs natively.** The native host boots a program on the kernel and answers its asks with real I/O: files, sockets, HTTP, processes, storage. The same host serves `orb run`, `orb` CLI programs, `orb mcp`, the Node and Python add-ons and generated Rust servers.
2. **Draw programs natively.** The Dioxus renderer paints pages in a desktop window, using the Blitz layout engine and the same compiled stylesheet as the web client, so a page looks the same in both. The terminal renderer paints the same pages as text.
3. **Generate a Rust project.** Like every shell, it can write a Cargo project from a program, with entry points for a server, a desktop window, a game client and a terminal.

## Key concepts

- **Native host (`Host`).** One `RuntimeKernel` plus the native ports a program asks for. It lives in `runtime/src/runtime.rs`, the largest file in the shell.
- **Boot.** Registering a program, configuring tracing and credentials, and refusing a production boot that lacks what it needs.
- **Renderer registry.** Maps a pattern name to the component that draws it. A pattern with no renderer gets a declared error, never a silent placeholder.
- **Pure renderers.** Each Dioxus or terminal component is a function from props to an element. It reads a view and sends events; it decides nothing.
- **orb-desktop.** The desktop GUI as a separate program over core's desktop protocol, so `orb` links no GUI. It also takes the screenshots for the render probe.
- **Render probe target.** The Dioxus renderer answers the verifier's question "can you draw every pattern this program uses?".

## How the code is organised

```mermaid
flowchart LR
  gen[src/<br/>generator]
  rt[runtime/<br/>native host]
  hosts[hosts/<br/>native · desktop · terminal]
  dx[renderers/dioxus]
  tui[renderers/tui]
  hosts --> rt
  hosts --> dx
  hosts --> tui
```

| Path | What it holds |
|---|---|
| [`src/`](src/lib.rs.md) | The generator: [shell](src/shell.rs.md), [backend](src/backend.rs.md), [models](src/models.rs.md) (serde structs per entity and event), `codegen/` entry points ([server](src/codegen/server.rs.md), [desktop](src/codegen/desktop.rs.md), [game](src/codegen/game.rs.md), [terminal](src/codegen/tui.rs.md)), the [shell program](src/shell_program.rs.md) and the `orb-shell-rust` and `orb-desktop` binaries. |
| [`runtime/src/`](runtime/src/runtime.rs.md) | The native host: [`runtime.rs`](runtime/src/runtime.rs.md) (~8k lines), [`run.rs`](runtime/src/run.rs.md) (run until done, stop on signals), [live replay](runtime/src/live_replay.rs.md), the [trace journal](runtime/src/trace.rs.md). |
| [`runtime/dioxus/`](runtime/dioxus/src/shell.rs.md) | The core the web and native Dioxus shells share: one schema pipeline, one event circuit, one registry. |
| [`hosts/native/`](hosts/native/src/lib.rs.md) | The program host crate: [boot](hosts/native/src/boot.rs.md), [store drivers as persistence](hosts/native/src/store.rs.md), [background servers](hosts/native/src/background.rs.md) for tests. |
| [`hosts/desktop/`](hosts/desktop/src/lib.rs.md) | `orb-desktop`: the window, offscreen rendering, sign-in, the native catalog. |
| [`hosts/terminal/`](hosts/terminal/src/lib.rs.md) | Runs the terminal UI in a real terminal. |
| [`hosts/browser/`](hosts/browser/src/lib.rs.md) | A thin Chrome DevTools client the verifier uses to walk a web client. |
| [`renderers/dioxus/`](renderers/dioxus/src/lib.rs.md) | The Dioxus renderer: [app](renderers/dioxus/src/app.rs.md), [registry](renderers/dioxus/src/registry.rs.md), [renderer contract](renderers/dioxus/src/renderer.rs.md), [scene canvases](renderers/dioxus/src/game.rs.md), audio, video, i18n, a Tailwind class merger, and `components/` (~250 files). |
| [`renderers/tui/`](renderers/tui/src/lib.rs.md) | The terminal renderer and its `components/` (~230 files). |
| `templates/rust-shell/` | The Cargo project template. |
| `scripts/gates/` | Screenshot parity checks between the native and web renderers. |

Vendored third-party code is not covered by these lessons.

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`renderers/dioxus/src/components/`](renderers/dioxus/src/components/index.md)
- [`renderers/dioxus/src/components/core/`](renderers/dioxus/src/components/core/index.md)
- [`renderers/dioxus/src/components/core/atoms/`](renderers/dioxus/src/components/core/atoms/index.md)
- [`renderers/dioxus/src/components/core/molecules/`](renderers/dioxus/src/components/core/molecules/index.md)
- [`renderers/dioxus/src/components/core/organisms/`](renderers/dioxus/src/components/core/organisms/index.md)
- [`renderers/dioxus/src/components/game/`](renderers/dioxus/src/components/game/index.md)
- [`renderers/tui/src/components/core/`](renderers/tui/src/components/core/index.md)
- [`renderers/tui/src/components/core/atoms/`](renderers/tui/src/components/core/atoms/index.md)
- [`renderers/tui/src/components/core/molecules/`](renderers/tui/src/components/core/molecules/index.md)
- [`renderers/tui/src/components/core/organisms/`](renderers/tui/src/components/core/organisms/index.md)
## Reading order

1. [`hosts/native/src/lib.rs`](hosts/native/src/lib.rs.md), to see what "the one native host" serves.
2. [`hosts/native/src/boot.rs`](hosts/native/src/boot.rs.md), then [`runtime/src/run.rs`](runtime/src/run.rs.md), to follow a program from boot to exit.
3. [`runtime/src/runtime.rs`](runtime/src/runtime.rs.md), section by section, for how each kind of ask is answered.
4. [`renderers/dioxus/src/lib.rs`](renderers/dioxus/src/lib.rs.md), [`app.rs`](renderers/dioxus/src/app.rs.md) and [`registry.rs`](renderers/dioxus/src/registry.rs.md), to see a page painted.
5. [`renderers/dioxus/src/renderer.rs`](renderers/dioxus/src/renderer.rs.md) and one component, to see the renderer contract in use.
6. [`src/lib.rs`](src/lib.rs.md) and [`src/backend.rs`](src/backend.rs.md), for the generator.

## For contributors

**One native host.** Every native way of running a program goes through this host. Do not add a second host for a new tool; add what it needs here.

**Hosts answer, they do not decide.** The host returns raw I/O. Ordering, retrying, filtering and evaluating belong to the kernel. When this host and the web host disagree, write a twin test on both and fix the one that drifted from the execution semantics.

**Parity with the web renderer.** The Dioxus renderer uses the web client's stylesheet and a port of its class merger, so pages look identical. Keep the merge table generated (never edit `tw_merge_table.rs` by hand) and run the parity gates after visual changes.

**Patterns get declared errors.** A missing renderer is an error the probe reports, not an empty box.

**Tests.** `cargo test -p` on the crate you changed, filtered to the affected tests.
