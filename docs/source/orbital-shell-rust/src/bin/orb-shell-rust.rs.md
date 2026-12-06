## The shell binary entry point
Lines: 1-3
This three line file is the binary target named orb-shell-rust. It is how the Rust shell runs as a separate program that other tools can call. Everything it does is in one expression: it calls orbital_core::shell_protocol::run and passes a reference to orbital_shell_rust::shell_program::RustProgram.

The main function returns std::process::ExitCode, and the value the run function returns is its result. The run function is defined in orbital_core and is not shown here. From its name and its use in the sibling desktop binary, it reads a request from the caller, lets the program value answer it and sets the exit status. RustProgram is defined in shell_program.rs, in the same crate, and is a value that implements the trait the protocol expects.

The design shows how shells are kept apart from the compiler. A shell is a program with a protocol rather than a library the compiler links in, so the compiler can ask for Rust output by running this binary. Unlike the desktop binary, this one does not install a tracing subscriber, so it prints no logs unless the callee does so on its own.

The binary uses the library crate by its name, orbital_shell_rust, which cargo derives from the package name. A package that has both a library and a binary can use the library from the binary with an ordinary use path, as here.

```mermaid
flowchart LR
A[main] --> B[shell protocol run]
B --> C[RustProgram]
```
