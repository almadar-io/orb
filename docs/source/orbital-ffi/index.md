# orbital-ffi

orbital-ffi is the one native library that Orbital's mobile apps link. It packages the kernel and the canvas renderer behind a C interface, so Swift on iOS and Kotlin on Android can drive them. On iOS it builds as a static library; on Android it builds as a shared library reached through JNI.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  ffi[orbital-ffi]
  ios[orbital-shell-ios]
  android[orbital-shell-android]
  core --> ffi
  canvas --> ffi
  ffi --> ios
  ffi --> android
```

Arrows point from a crate to the crates that use it. It is the phone's counterpart of [orbital-wasm](../orbital-wasm/index.md), which does the same job in a browser.

## What it does, in plain terms

A phone app written in Swift or Kotlin cannot use Rust types. It can call C functions that pass strings and opaque pointers. This crate offers exactly that: the app holds a handle to a kernel, sends events as JSON strings and gets JSON back. A second set of functions does the same for the canvas renderer.

No compiler runs on a device. The app ships an already resolved program, and the kernel runs it. The crate makes no decisions about the program; it only converts strings at the boundary.

## Key concepts

- **Kernel C ABI.** `orbital_kernel_*` functions over an opaque handle to core's `EmbeddedKernel`.
- **Renderer C ABI.** Re-exported from orbital-canvas, for drawing canvases.
- **JNI bridges.** Kotlin declares `external` functions; the JVM looks up long mangled symbol names. This crate defines those symbols and forwards each to the C ABI.
- **No panics across the boundary.** A Rust panic must never unwind into the JVM or Swift, so every exported function catches it.
- **Platform log.** Kernel and canvas logs go to logcat on Android and the unified log on Apple systems.
- **Goldens.** Recorded scripts drive every kernel operation, and their outputs must match stored files. orbital-core replays the same scripts, so the C ABI and the kernel cannot drift apart.

## How the code is organised

Eight source files, about 3,800 lines.

```mermaid
flowchart LR
  swift[Swift app]
  kotlin[Kotlin app]
  jni[JNI bridges]
  kapi[kernel_c_api]
  capi[canvas c_api]
  swift --> kapi
  swift --> capi
  kotlin --> jni
  jni --> kapi
  jni --> capi
```

| File | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root; re-exports the canvas C ABI. |
| [`src/kernel_c_api.rs`](src/kernel_c_api.rs.md) | The kernel C ABI over `orbital_core::embed`. |
| [`src/jni_kernel_bridge.rs`](src/jni_kernel_bridge.rs.md) | JNI symbols for the kernel. |
| [`src/jni_bridge.rs`](src/jni_bridge.rs.md) | JNI symbols for the renderer. |
| [`src/jni_util.rs`](src/jni_util.rs.md) | String and array marshalling shared by both bridges. |
| [`src/platform_log.rs`](src/platform_log.rs.md) | Routes tracing to the platform log. |
| [`src/embed_golden_tests.rs`](src/embed_golden_tests.rs.md), [`src/frame_tests.rs`](src/frame_tests.rs.md) | Golden wire tests and tick-clock tests. |
| [`build.rs`](build.rs.md) | Build script. |
| [`benches/c_abi_fixtures/`](benches/c_abi_fixtures/main.rs.md) | A benchmark that drives the C ABI through recorded scenarios. |

## Reading order

1. [`src/lib.rs`](src/lib.rs.md), for what the library contains.
2. [`src/kernel_c_api.rs`](src/kernel_c_api.rs.md), to see how a handle and JSON strings stand in for the kernel.
3. [`src/jni_util.rs`](src/jni_util.rs.md), then [`src/jni_kernel_bridge.rs`](src/jni_kernel_bridge.rs.md), to see how Android reaches the same functions.
4. [`src/embed_golden_tests.rs`](src/embed_golden_tests.rs.md), to see how the wire is pinned.

## For contributors

**Marshal only.** Decisions about the program belong in orbital-core's embed module, never here. The browser and the phones must behave identically.

**Add an operation in three places.** A new kernel operation needs a C function in `kernel_c_api.rs`, a JNI forwarder in `jni_kernel_bridge.rs`, and a golden script. Swift calls the C function directly.

**Building device libraries.** They are built from the `orbital-rust` workspace with `make ios-lib` and `make android-lib`. The canvas is compiled with its `http` feature here, so phones can fetch remote assets.
