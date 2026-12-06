## The shell binary entry point
Lines: 1-3
This is the whole executable for the Android shell. It sits in the bin folder of the orbital-shell-android crate, so cargo builds it as a separate program next to the library. The file holds a single function, main, and nothing else.

main returns std::process::ExitCode instead of unit. That is the standard way to let a Rust program choose its process exit status without calling process::exit, which would skip destructors. The value comes straight from the call it makes.

The call is orbital_core_base::shell_protocol::run, handed a reference to AndroidProgram from the shell_program module of the library crate. The run function is defined elsewhere, in orbital-core-base, and this file does not show what it does inside. What the file does show is the shape of the design: the protocol loop lives once in the kernel's base crate, and each shell only supplies a value describing itself. Passing the program by reference lets run accept any type that fits whatever interface it declares, which is Rust's usual way to express a plug-in point with a trait.

Because nothing else lives here, the crate's logic stays in the library and the binary stays a thin launcher.

```mermaid
flowchart LR
A[main] --> B[shell_protocol run]
B --> C[AndroidProgram]
```
