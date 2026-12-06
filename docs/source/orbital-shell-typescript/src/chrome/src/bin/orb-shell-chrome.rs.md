## The binary entry point
Lines: 1-3

This is the whole executable for the chrome shell: a main function that returns std::process::ExitCode and does one thing. It calls the run function from the shell_protocol module of orbital_core_base, handing it a reference to the ChromeProgram type from the shell_program module of the orbital_shell_chrome crate.

Returning ExitCode instead of unit lets main report success or failure to the operating system without calling process exit directly, so destructors still run. The argument is a unit struct passed by reference, which suggests that run takes something implementing a shared protocol trait, defined in orbital_core_base and not shown here.

The idea at work is separation of binary and library: the binary is three lines, and the library crate holds all behavior, so the same logic can be tested and reused.

```mermaid
flowchart LR
A[main] --> B[shell_protocol run]
B --> C[ChromeProgram]
```

## How the crate uses it
Lines: 3-3

The orb tool presumably launches this binary as an external shell process that speaks the shell protocol. Everything it does is defined in shell_program.rs and the core base crate, neither of which is part of this file.
