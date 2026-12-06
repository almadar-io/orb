## What this file is for
Lines: 1-17

This file makes the chrome shell speak the shell protocol, so the orb tool can run it as a separate process named orb-shell-chrome. The doc comment says it is the Chrome extension shell as a program. It imports write_project from orbital_core_base along with the protocol types GenerateRequest, GenerateResponse, ShellDescription, ShellFailure and ShellProgram and two error codes.

ChromeProgram here is a unit struct with no fields. Note it shares a name with the data struct in program.rs; the two live in different modules. The private function resolved takes a borrowed request and returns the resolved schema clone, or a ShellFailure with CODE_BAD_REQUEST. It uses ok_or_else, which turns an Option into a Result and builds the error lazily through a closure only when the value is missing.

```mermaid
flowchart LR
A[GenerateRequest] --> B[resolved]
B --> C[OrbitalSchema]
B --> D[ShellFailure]
```

## The ShellProgram implementation
Lines: 19-46

The impl ShellProgram for ChromeProgram has two methods. describe returns a ShellDescription built with the description helper, naming the shell chrome and passing the crate version from the env! macro CARGO_PKG_VERSION, which is read at compile time.

generate does the real work and returns Result of GenerateResponse or ShellFailure. It gets the resolved schema, converts it to a serde_json Value, and picks service runtimes either from the request or from the baked service registry in orbital_core_base. A match on a borrowed Option shows the two cases. It then calls check_program, mapping the Vec of errors to a single ShellFailure whose message joins the errors with newlines; map_err converts the error type on the Err path.

With a valid ChromeProgram it builds a ChromeBackend and calls write_project with the module, output directory, a fresh ChromeShell, the backend and the write options. The response lists the written files, any warnings, and next steps: change directory, pnpm install and build, and load dist as an unpacked extension. The question mark after write_project converts its error to a ShellFailure, so a From conversion exists elsewhere.

```mermaid
sequenceDiagram
participant O as orb
participant P as ChromeProgram
participant C as check_program
participant W as write_project
O->>P: generate request
P->>C: program and runtimes
C-->>P: checked program
P->>W: module and backend
W-->>P: generated files
P-->>O: GenerateResponse
```

## How the crate uses it
Lines: 46-46

The binary in bin calls shell_protocol run with this type, so this file is the point where the crate meets the outside world. Everything it calls is defined in program.rs, backend.rs, shell.rs or the core base crate.
