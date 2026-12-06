# orbital-shell-ios

orbital-shell-ios turns an Orbital program into an iPhone app. It writes an Xcode project with SwiftUI screens, and that project runs the program on the kernel through the static library from [orbital-ffi](../orbital-ffi/index.md). A second variant writes a project that draws with the shared Dioxus GPU renderer from [orbital-shell-rust](../orbital-shell-rust/index.md) instead of SwiftUI.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  ffi[orbital-ffi]
  dx[Dioxus renderer]
  ios[orbital-shell-ios]
  cli[orb]
  core --> ios
  canvas --> ios
  ffi --> ios
  dx --> ios
  ios -. shell program .-> cli
```

Arrows point from a crate to the crates that use it. The shell reads the IR from orbital-core. The apps it writes link orbital-ffi (the kernel and canvas C ABI), and the native GPU variant uses the Dioxus renderer. `orb` runs `orb-shell-ios` as a separate program over the shell protocol and does not link it (dotted arrow). Its twin is [orbital-shell-android](../orbital-shell-android/index.md), with the same structure in Kotlin.

## What it does, in plain terms

The iPhone app contains no generated business logic. The kernel runs the program, just as it does on the web and on Android. The Rust generator writes the project around it: the Xcode setup, Swift types for entities and events, screens that call the right SwiftUI renderer for each pattern, and the bundled program and language data.

The renderers are a fixed Swift library, one SwiftUI view per UI pattern. `CorePatternRegistry` maps each pattern name in the UI tree to the view that draws it. Swift reaches the kernel through `OrbitalKernelBridge`, which declares the kernel's C functions and passes JSON strings.

## Key concepts

- **Shell and backend.** `shell.rs` knows the project: the template, the build and run commands. `backend.rs` writes the Swift source.
- **Renderer pack.** The SwiftUI renderer sources and pattern fixtures, read from the shipped `almadar-renderers-ios` package.
- **Pattern registry.** Pattern name to SwiftUI view.
- **Kernel bridge.** Swift declarations bound to the kernel's C symbols with `@_silgen_name`. The kernel is an opaque pointer; returned strings are freed with `orbital_kernel_free_string`.
- **AnyCodable.** A Swift type that holds any JSON value, for data whose shape is not known when the app is compiled.
- **Native GPU variant.** A project that runs the Dioxus renderer on the GPU instead of SwiftUI.

## How the code is organised

```mermaid
flowchart LR
  gen[src/<br/>shell · backend]
  pack[pack.rs]
  swiftui[renderers/swiftui]
  native[renderers/native<br/>GPU host]
  gen --> pack --> swiftui
  gen --> native
```

| Path | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root. |
| [`src/shell.rs`](src/shell.rs.md) | The iOS shell: template, build and run commands. |
| [`src/backend.rs`](src/backend.rs.md) | The Swift generator (~4.5k lines, the largest file). |
| [`src/pack.rs`](src/pack.rs.md) | Where the renderer pack comes from. |
| [`src/native_gpu.rs`](src/native_gpu.rs.md) | The native GPU variant. |
| [`src/shell_program.rs`](src/shell_program.rs.md) | The shell-protocol program behind `orb-shell-ios`. |
| `core/` | Shared Swift helpers: [AnyCodable](core/AnyCodable.swift.md) and [Indirect](core/Indirect.swift.md). |
| `renderers/swiftui/renderers/` | The SwiftUI renderer library: `atoms/` (55), `molecules/` (133), `organisms/` (24), `templates/`, the [pattern registry](renderers/swiftui/renderers/CorePatternRegistry.swift.md), [theme](renderers/swiftui/renderers/AlmadarTheme.swift.md) and shared helpers. |
| `renderers/swiftui/renderers/bridge/` | [Kernel bridge](renderers/swiftui/renderers/bridge/OrbitalKernelBridge.swift.md), [canvas bridge](renderers/swiftui/renderers/bridge/OrbitalGameBridge.swift.md), sign-in and auth. |
| [`renderers/native/host/`](renderers/native/host/src/lib.rs.md) | The Rust entry point of the native GPU host. |
| `templates/ios-shell/` | The project template: [App](templates/ios-shell/Sources/OrbitalApp/App.swift.md) and [ContentView](templates/ios-shell/Sources/OrbitalApp/ContentView.swift.md). |

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`renderers/swiftui/renderers/`](renderers/swiftui/renderers/index.md)
- [`renderers/swiftui/renderers/atoms/`](renderers/swiftui/renderers/atoms/index.md)
- [`renderers/swiftui/renderers/molecules/`](renderers/swiftui/renderers/molecules/index.md)
- [`renderers/swiftui/renderers/organisms/`](renderers/swiftui/renderers/organisms/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md) and [`src/shell.rs`](src/shell.rs.md), to see what an iOS project needs.
2. [`src/backend.rs`](src/backend.rs.md), to see what gets generated.
3. [`renderers/swiftui/renderers/bridge/OrbitalKernelBridge.swift`](renderers/swiftui/renderers/bridge/OrbitalKernelBridge.swift.md), to see how Swift talks to the kernel.
4. [`renderers/swiftui/renderers/CorePatternRegistry.swift`](renderers/swiftui/renderers/CorePatternRegistry.swift.md), then one molecule, to see a pattern drawn.
5. [`templates/ios-shell/Sources/OrbitalApp/App.swift`](templates/ios-shell/Sources/OrbitalApp/App.swift.md), to see where the app starts.

## For contributors

**The kernel runs the program.** Generated Swift must never decide what the program does. If a screen needs logic, it belongs in the program or in orbital-core.

**Keep the twins in step.** iOS and Android share the renderer layout and the pattern list. A new pattern or bridge function lands in both shells.

**Renderers are pure.** A SwiftUI renderer draws its props and sends events. It never fetches, filters or invents data.

**Tests.** `cargo test -p orbital-shell-ios` with a name filter for the generator; `scripts/check-pack.mjs` checks the renderer pack.
