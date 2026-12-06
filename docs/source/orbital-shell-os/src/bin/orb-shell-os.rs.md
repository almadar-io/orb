## The OS shell binary
Lines: 1-3
This is the whole executable for the Orbital OS shell. The main function returns std::process::ExitCode, which lets the program pick its exit status without calling exit directly, so destructors still run.

It calls orbital_core_base::shell_protocol::run with a reference to OsProgram, defined in this crate's shell_program module. The run function lives in the core base crate and is not in this file. It takes any type that implements the ShellProgram trait, so the same entry code serves every shell.

```mermaid
flowchart LR
A[main] --> B[shell_protocol run]
B --> C[OsProgram]
```

## How the rest of the crate uses it
Lines: 3-3
Nothing in the crate calls this file. It is the thin launch point that the orb command line starts as a separate program, while the logic lives in shell_program.
