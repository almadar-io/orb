## The Android shell crate root
Lines: 1-13
This is the root of the orbital-shell-android library. Its doc comment says the crate is the native Android shell for the Orbital compiler and that it emits a Jetpack Compose Gradle project from an OirModule, the intermediate representation defined elsewhere in the kernel.

The file does two jobs and holds no logic. First it declares modules with mod. The backend, native_gpu, pack and shell modules are private, which means code outside the crate cannot name them. Only shell_program is declared pub mod, because the binary in the bin folder reaches it by path as orbital_shell_android::shell_program. Rust modules are private by default, and visibility is widened one item at a time.

Second it re-exports with pub use. Names such as classify_oir_type, AndroidBackend, ANDROID_EXTRA_SNAPSHOTS, require_renderer_pack, RENDERER_INTERFACE and AndroidShell are lifted out of their private modules to the crate root. A re-export lets the crate keep a small flat public surface while the files stay organized internally. The native_gpu module is not re-exported here, so it is used only inside the crate.

```mermaid
flowchart LR
A[lib root] --> B[backend]
A --> C[pack]
A --> D[shell]
A --> E[shell_program]
A --> F[native_gpu]
```

## How the crate uses it
Lines: 13-13
Everything outside the crate sees the root's names: the shell type, the backend type and the renderer pack check. The binary file reaches the one public module, shell_program, directly.
