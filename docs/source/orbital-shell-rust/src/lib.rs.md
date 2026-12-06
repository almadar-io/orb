## The crate root
Lines: 1-20
This file is the root of the orbital_shell_rust crate. Its doc comment says it provides the Shell and Backend implementations that turn an Orbital Intermediate Representation, the OirModule, into a native Rust Cargo project: the host entry for the served program and the client entry points.

The file declares modules. mod backend and mod models are private. pub mod codegen is public. The host module is special: it uses the path attribute with the value ../hosts/native/src/lib.rs, so the module's source is the root file of another folder of the repository, and the module is public as pub mod host. The path attribute lets one crate compile code that lives outside its src folder, which is how the shell shares the native host sources with the hosts folder and its own layout. mod shell is private, and pub mod shell_program is public.

The pub use lines re-export RustBackend and RustRenderer from backend and RustShell from shell. A consumer can write orbital_shell_rust::RustShell without knowing the file layout. Private modules whose items are re-exported are the usual way to publish a small API.

The last block is conditional compilation. The cfg attribute with feature equal to desktop makes the next item exist only when the crate is built with the desktop feature, and it declares pub mod desktop with a path attribute to ../hosts/desktop/src/lib.rs. The desktop host pulls in a window toolkit, so it is optional, and the orb-desktop binary uses it.

```mermaid
flowchart LR
A[lib] --> B[backend]
A --> C[shell]
A --> D[host native]
A --> E[desktop optional]
A --> F[7 more modules]
```
