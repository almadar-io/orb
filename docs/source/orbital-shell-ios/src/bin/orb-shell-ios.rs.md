## The iOS shell binary
Lines: 1-3
This is the entire executable for the iOS shell. The main function returns std::process::ExitCode, the standard library type that lets a program choose its exit status without calling exit by hand. Returning it from main means destructors still run before the process ends.

The body makes one call into orbital_core_base::shell_protocol::run and hands it a reference to IosProgram, a type defined in this crate's shell_program module. The run function is defined in the core base crate and is not in this file. It reads a request on behalf of the shell, calls the program's methods, and reports the outcome as an exit code. The reference is borrowed, so run only needs to read the program, and the program is a unit struct with nothing to own.

```mermaid
flowchart LR
A[main] --> B[shell_protocol run]
B --> C[IosProgram]
```

## How the rest of the crate uses it
Lines: 3-3
Nothing else uses this file. It is a thin entry point: the iOS shell logic lives in the library part of the crate, and the orb command line launches this binary as a separate program speaking the shell protocol.
