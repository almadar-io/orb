# orbital-shell-android

orbital-shell-android turns an Orbital program into an Android app. It writes a Gradle project with Jetpack Compose screens, and that project runs the program on the kernel through the native library from [orbital-ffi](../orbital-ffi/index.md). A second variant writes a project that draws with the shared Dioxus GPU renderer from [orbital-shell-rust](../orbital-shell-rust/index.md) instead of Compose.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  ffi[orbital-ffi]
  dx[Dioxus renderer]
  android[orbital-shell-android]
  cli[orb]
  core --> android
  canvas --> android
  ffi --> android
  dx --> android
  android -. shell program .-> cli
```

Arrows point from a crate to the crates that use it. The shell reads the IR from orbital-core. The apps it writes link orbital-ffi (kernel and canvas behind JNI), and the native GPU variant uses the Dioxus renderer. `orb` runs `orb-shell-android` as a separate program over the shell protocol and does not link it (dotted arrow). Its twin is [orbital-shell-ios](../orbital-shell-ios/index.md), which has the same structure in Swift.

## What it does, in plain terms

The phone app does not contain generated business logic. The kernel runs the program, exactly as it does on the web. The Rust generator writes the project around it: the Gradle setup, Kotlin data classes for entities and events, screens that call the right Compose renderer for each pattern, and the bundled program and language data.

The renderers are a fixed Kotlin library, one Compose function per UI pattern: buttons, forms, lists, charts, canvases. A lookup table, `CorePatternRegistry`, maps each pattern name in the UI tree to the function that draws it. Kotlin reaches the kernel through `OrbitalKernelBridge`, which holds a handle and passes JSON.

## Key concepts

- **Shell and backend.** `shell.rs` knows the project: where the Gradle template lives and which commands build and run it. `backend.rs` writes the Kotlin source.
- **Renderer pack.** The Compose renderer sources and pattern fixtures the generated project needs, read from the shipped `almadar-renderers-android` package.
- **Pattern registry.** Pattern name to Compose function.
- **Kernel bridge.** Kotlin `external` functions that reach the kernel C ABI through JNI, plus a typed wrapper.
- **Native GPU variant.** A GameActivity project that runs the Dioxus renderer on the GPU instead of Compose.

## How the code is organised

```mermaid
flowchart LR
  gen[src/<br/>shell · backend]
  pack[pack.rs]
  compose[renderers/compose]
  native[renderers/native<br/>GPU host]
  gen --> pack --> compose
  gen --> native
```

| Path | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root. |
| [`src/shell.rs`](src/shell.rs.md) | The Android shell: template, build and run commands. |
| [`src/backend.rs`](src/backend.rs.md) | The Kotlin generator (~5k lines, the largest file). |
| [`src/pack.rs`](src/pack.rs.md) | Where the renderer pack comes from. |
| [`src/native_gpu.rs`](src/native_gpu.rs.md) | The native GPU variant. |
| [`src/shell_program.rs`](src/shell_program.rs.md) | The shell-protocol program behind `orb-shell-android`. |
| `renderers/compose/renderers/` | The Compose renderer library: `atoms/` (55), `molecules/` (133), `organisms/` (24), `templates/`, the [pattern registry](renderers/compose/renderers/CorePatternRegistry.kt.md), [theme](renderers/compose/renderers/AlmadarTheme.kt.md) and shared helpers. |
| `renderers/compose/renderers/bridge/` | [Kernel bridge](renderers/compose/renderers/bridge/OrbitalKernelBridge.kt.md), [canvas bridge](renderers/compose/renderers/bridge/OrbitalGameBridge.kt.md), sign-in and auth. |
| [`renderers/native/host/`](renderers/native/host/src/lib.rs.md) | The Rust entry point of the native GPU host. |

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`renderers/compose/renderers/`](renderers/compose/renderers/index.md)
- [`renderers/compose/renderers/atoms/`](renderers/compose/renderers/atoms/index.md)
- [`renderers/compose/renderers/molecules/`](renderers/compose/renderers/molecules/index.md)
- [`renderers/compose/renderers/organisms/`](renderers/compose/renderers/organisms/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md) and [`src/shell.rs`](src/shell.rs.md), to see what an Android project needs.
2. [`src/backend.rs`](src/backend.rs.md), to see what gets generated.
3. [`renderers/compose/renderers/bridge/OrbitalKernelBridge.kt`](renderers/compose/renderers/bridge/OrbitalKernelBridge.kt.md), to see how Kotlin talks to the kernel.
4. [`renderers/compose/renderers/CorePatternRegistry.kt`](renderers/compose/renderers/CorePatternRegistry.kt.md), then one molecule, to see a pattern drawn.
5. [`src/native_gpu.rs`](src/native_gpu.rs.md), for the GPU variant.

## For contributors

**The kernel runs the program.** Generated Kotlin must never decide what the program does. If a screen needs logic, it belongs in the program or in orbital-core.

**Keep the twins in step.** Android and iOS have the same renderer layout and the same pattern list. A new pattern or bridge function lands in both shells.

**Renderers are pure.** A Compose renderer draws its props and sends events through `onEvent`. It never fetches, filters or invents data.

**Tests.** `cargo test -p orbital-shell-android` with a name filter for the generator; `scripts/check-pack.mjs` checks the renderer pack.
