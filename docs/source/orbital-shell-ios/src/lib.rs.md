## What this crate root is for
Lines: 1-4
This is the root of the orbital-shell-ios library. Its doc comment says the crate is the native iOS shell for the Orbital compiler and that it emits a SwiftUI Xcode project from an OirModule. The file itself holds no logic. It only declares modules and chooses which of their items the outside world can see.

## Module declarations
Lines: 5-9
Five modules are declared. The backend, pack and shell modules are written with plain mod, which makes them private to the crate. The native_gpu and shell_program modules are written with pub mod, so other crates can reach them by path. Rust modules are private by default, and pub is the explicit opt in to being part of the public interface.

```mermaid
flowchart LR
A[lib.rs] --> B[backend]
A --> C[pack]
A --> D[shell]
A --> E[native_gpu]
A --> F[shell_program]
```

## Re-exports
Lines: 11-13
Three pub use lines lift selected items out of the private modules to the crate root. From backend come classify_oir_type, ios_snapshot_excluded, IosBackend and IOS_SNAPSHOT_EXCLUDED. From pack come require_renderer_pack and RENDERER_INTERFACE. From shell comes IosShell. A pub use re-export lets callers write the short path while the file layout stays an internal detail.

The shell_program module uses these exports itself, for instance crate::IosShell and crate::require_renderer_pack. The definitions are in the other files.

```mermaid
flowchart LR
A[IosBackend] --> D[crate root]
B[IosShell] --> D
C[require_renderer_pack] --> D
```
