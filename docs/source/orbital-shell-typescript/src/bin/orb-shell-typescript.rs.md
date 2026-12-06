## What this file is for
Lines: 1-3
This is the binary entry point of the TypeScript shell. A Rust binary starts at the main function. The file lives in the bin folder of the crate, so Cargo builds it as an executable named orb-shell-typescript, separate from the library.

## main
Lines: 1-3
main returns std::process::ExitCode, a type that tells the operating system whether the program succeeded. Its one statement calls shell_protocol::run in the orbital_core_base crate, passing a reference to TypeScriptProgram from the library's shell_program module, and returns the result. TypeScriptProgram is a unit-like value defined elsewhere in the library, and run takes a reference to it, which works when it implements a trait that the run function is generic over. That trait is defined in orbital_core_base, not here.

The design keeps the binary tiny: the protocol that a shell speaks to the orb tool lives in the core crate, and the TypeScript-specific behavior lives in the library.

```mermaid
flowchart LR
A[main] --> B[shell_protocol run]
C[TypeScriptProgram] --> B
```

## How the crate uses it
Lines: 3-3
The orb tool starts this binary as a shell process and speaks the shell protocol with it. The library crate holds everything else.
