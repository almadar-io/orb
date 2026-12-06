## What this file is for
Lines: 1-14

This is the root of the orbital_shell_chrome library crate. Its doc comment describes the crate: a Manifest V3 Chrome extension shell for the Orbital compiler. Like the Android and iOS shells, it bundles the resolved program instead of generating application code. The extension's service worker runs the program with its Chrome ports, and the side panel renders it over a message channel.

Four pub mod declarations name the submodules: backend, program, shell and shell_program. Each one is a separate file. Marking them pub makes the modules reachable from outside the crate, for example by the binary in bin that uses the shell_program module by path.

Three pub use lines re-export the most important items at the crate root: ChromeBackend, check_program with ChromeProgram and ProgramError, and ChromeShell. A re-export lets callers write the short path without knowing which file defines an item, which is the usual way a Rust crate shapes its public face.

```mermaid
flowchart LR
A[lib] --> B[backend]
A --> C[program]
A --> D[shell]
A --> E[shell_program]
```

## How the crate uses it
Lines: 14-14

This file holds no logic. It is the table of contents that ties the pieces together: program checks the input, backend writes the files, shell drives the build, and shell_program speaks the protocol used by the binary.
