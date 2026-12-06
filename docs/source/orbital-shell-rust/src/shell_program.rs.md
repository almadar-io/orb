## What the file is for
Lines: 1-69
This file makes the Rust shell a program that speaks the shell protocol of orbital_core, the same protocol the orb-shell-rust binary runs. A shell program answers two questions: what are you, and generate this. The file defines RustProgram, a unit struct with no fields, and implements the ShellProgram trait for it.

The constant TUI_DEFERRED holds a message saying the terminal renderer is deferred under a gap code and that its standalone binary has no run_program entry yet. describe builds a ShellOption named after RustRenderer::OPTION, with the description that the renderer set is every client plus the server, the list of allowed values holding only all, and the default all. It calls the protocol helper description with the shell name rust, the crate version read at compile time with env!, a false flag for needing a resolved program, and the option list. Then it sets needs_served to true on the mutable result, because this shell serves a program on the native kernel.

generate refuses the terminal renderer with a bad request failure. It then decides whether it serves: the request mode must not be Client. If it serves, it extracts the served program, else none. It calls write_project from orbital_core with the module, the output folder, a new RustShell, a new RustBackend and the write options. It collects the written file names and, if there is a program, writes it to program.orb under the output with fs::write, converting an I/O error to a ShellFailure with map_err and adding the name to the list. The response carries the files, the warnings and the next steps.

```mermaid
sequenceDiagram
participant C as Compiler
participant P as RustProgram
participant W as write project
C->>P: describe
P-->>C: options and needs served
C->>P: generate
P->>W: module and backend
W-->>P: written files
P-->>C: response
```

## Reading the request
Lines: 70-105
served_program takes the request and returns a String or a ShellFailure. The served field is an Option, and ok_or_else turns None into an Err built by a closure, so the failure message is only constructed when needed. The message says the Rust shell serves a program on the native kernel and the request carries none. The question mark returns it early.

A closure named serialize turns a serde_json::Error into a ShellFailure with the generate failed code. It is reused twice, which is possible because the closure borrows nothing. The program is turned into a serde_json Value with to_value, then passed through canonical_json from orbital_core::util, which orders keys so the same program always gives the same text, and then written as a string. Canonical ordering matters for generated files because it makes the output stable between runs.

renderer reads the option from the request map. A missing key gives All. A string is parsed with RustRenderer::parse, and an unknown value gives a bad request failure listing the allowed values with the debug format. Any other JSON type gives a different bad request message. The match patterns reach into the serde_json Value enum directly.

```mermaid
flowchart LR
A[Request options] --> B[renderer]
B --> C[All]
B --> D[Tui]
B --> E[Failure]
```

## The tests
Lines: 106-252
The test module builds requests by hand. served creates a minimal OrbitalSchema from a json! macro and unwrap; request builds a GenerateRequest with the IR version, an empty OirModule and options collected from pairs. scratch gives a temporary folder named with the process id and removes any old one first.

The tests cover the contract. The renderer option defaults to All, accepts tui, and refuses an unknown name or a non string. The terminal renderer is refused with the deferred message and writes nothing, checked by the output folder not existing. describe offers only the all renderer, needs no resolved program and asks for the served program. A full or server generate without a served program fails with a bad request that names the served program, while client mode, the control case, succeeds and writes no program file. Finally a served program is written as program.orb and its name field round trips through JSON.

In the crate, orb-shell-rust.rs passes RustProgram to the protocol runner, and this file uses the backend, the shell and the PROGRAM_FILE constant from the server code generator.

```mermaid
flowchart LR
A[Tests] --> B[Renderer option]
A --> C[Describe]
A --> D[Missing program]
A --> E[Served program]
```
