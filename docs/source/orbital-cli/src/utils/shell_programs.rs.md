## What this file is for
Lines: 1-45
The header says orb runs every shell as a program through orbital_core::shell_protocol and links none. This file is the client side of that protocol inside orbital-cli: it finds a shell binary, checks that it speaks this orb's IR version, and asks it to generate or emit files. The imports pull the generator entry point and GenerateError from the compiler and request, response and description types from the shell protocol.

ShellProgram is a struct of a binary path and a ShellDescription. failure turns a ShellFailure into an anyhow error with its code and message in brackets. own_dir returns the directory of the running binary: current_exe, then canonicalize, then parent, with the question mark operator on Option, so the whole chain returns None on any failure.

locate finds the named shell by looking in the binary's own directory, the working directory and the user store, then asks the program to describe itself. It checks that the shell's accepted IR version range contains IR_VERSION and bails with a coded error telling the user to run orb update otherwise. The constants are interpolated directly inside the format string, which Rust allows for plain identifiers.

```mermaid
flowchart LR
A[locate] --> B[find_shell]
A --> C[describe]
C --> D[ir_versions accepts]
D --> E[ShellProgram]
```

## Building a request and generating
Lines: 46-119
request assembles a GenerateRequest from the module, the optional resolved and served schemas, the lazy programs, the source path, the write options and the shell options, a BTreeMap of JSON values. It clones the module because the request owns its data.

generate is the main entry. It locates the shell and works out two flags from its description: whether it needs a served program, only when the mode is not Client, and whether it needs the resolved split. It then calls generate_from_file_with_source_resolved with a closure. The closure is where the work happens: if a server is needed, it takes the split program as is when there are no lazy behaviors, normalizing function shapes, or resolves it again, and accepts it only if it declares an http endpoint. Otherwise it stores a refusal in the outer variable refused and returns GenerateError::Backend. The closure mutates a captured variable, which the borrow checker allows because the borrow ends when the closure is dropped.

For the request, it builds the client split when needed and calls shell_protocol::invoke on the binary, mapping a failure into GenerateError::ShellProgram. After the call, a stored refusal takes precedence over the generate result, and the question mark converts the generator error to anyhow.

```mermaid
sequenceDiagram
participant G as generate
participant C as Compiler
participant S as Shell program
G->>C: generate_from_file_with_source_resolved
C->>G: closure with module and split
G->>S: invoke with GenerateRequest
S-->>G: GenerateResponse
```

## Emit, report and splitting lazy programs
Lines: 120-182
emit locates a shell and calls invoke_emit to get the files in memory, written nowhere. report_lines builds the text orb compile prints from a response: a count line, then warnings and next steps if present, using extend on a vector with a mapped iterator.

client_split clones the split program, normalizes it and flattens the lazy behaviors. flatten_lazy is recursive: for each lazy item it builds the orbRef relative to the folder, clones and normalizes the schema, computes the child folder with rsplit_once, pushes a LazyProgram and recurses into the item's own lazy list. resolve_compiled_schema parses the compile path and resolves it against the original source path so relative imports are found.

## Compiler options
Lines: 183-194
compiler_options_or_bail builds CompilerOptions from the environment, loads the service registry runtimes, and bails with a coded message if package discovery failed. That error is environmental rather than an authoring error, so a compile must not go on as if no packages were installed.

## How the crate uses it
Lines: 1-194
The compile, emit and desktop code in orbital-cli call locate, generate, emit, report_lines, flatten_lazy, resolve_compiled_schema and compiler_options_or_bail. The desktop file uses own_dir to find the orb-desktop program. The wire types are defined in orbital_core, not here.
