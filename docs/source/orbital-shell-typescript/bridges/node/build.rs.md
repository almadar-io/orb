## The build script of the Node bridge
Lines: 1-3
This file is a Cargo build script. Cargo compiles a file named build.rs before the crate itself and runs it, so a package can prepare things the real compile needs. This one has a single function, main, which calls napi_build::setup, and that is the whole file.

napi_build is the build helper of the napi-rs project, the toolkit that lets Rust code be loaded by Node as a native addon. Calling setup emits the linker settings that a Node addon needs on the current platform, such as allowing symbols that Node provides at load time to stay undefined in the shared library. Without it the addon would fail to link on some systems. The function is defined in the napi_build crate and not in this file.

A build script talks to Cargo through lines it prints, and the helper prints them, so this file needs no output of its own. The Node bridge library in src/lib.rs relies on this step to become a loadable addon.

```mermaid
flowchart LR
A[Cargo] --> B[build rs main]
B --> C[napi build setup]
C --> D[Linker settings]
```
