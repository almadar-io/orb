## What this file is for
Lines: 1-24
This is the root of the orbital-ffi crate, the one native library both mobile shells link. The header says it carries the renderer C ABI, the kernel C ABI and the JNI forwarders, built as a staticlib for iOS and a cdylib for Android. Those crate types are chosen in the manifest, which is defined elsewhere.

The file is only a module list. pub use orbital_canvas::c_api re-exports the canvas C ABI under this crate's name, so the renderer functions are part of the same library. Then pub mod lines declare jni_bridge, jni_kernel_bridge, jni_util, kernel_c_api and platform_log. A pub mod makes a file's public items reachable from outside the crate, and a module's visibility is set by its own declaration.

Two more modules, embed_golden_tests and frame_tests, are declared with cfg test, so they compile only for the test build and add nothing to the shipped library.

## The test fixture helper
Lines: 16-24
resolved_fixture is compiled only under test and is pub(crate), visible to the whole crate but not outside it. It builds a path from CARGO_MANIFEST_DIR, read at compile time, then tests/fixtures/resolved and the name with a json suffix, reads the file and panics with the path and error if reading fails. The doc comment says a test in orbital-rust named ffi_resolved_fixtures regenerates and checks those files.

The kernel tests in kernel_c_api, the golden tests and the frame tests all call this helper to boot a kernel from a resolved schema, because the device-side kernel never runs the compiler. Since each test module reaches the helper through the crate root as crate::resolved_fixture, one definition serves them all.

```mermaid
flowchart LR
A[lib.rs] --> B[kernel_c_api]
A --> C[jni_kernel_bridge]
A --> D[jni_bridge]
A --> E[jni_util]
A --> F[platform_log]
```
