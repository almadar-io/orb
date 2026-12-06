## What this file is for
Lines: 1-47
This file defines the protocol between the orb program and the shell programs. Each shell ships as its own executable named orb-shell followed by the shell name. The header lists three commands: describe prints a description as JSON, generate reads a request as JSON on standard input, writes the project and prints a reply, and emit reads the same request and prints the generated files without writing anything.

IR_VERSION is a public u32 constant set to 2, and the comment says it is the one contract between orb and its shells. Six public string constants are the error codes, such as ORB_SHELL_IR_INCOMPATIBLE and ORB_SHELL_NOT_INSTALLED. IrVersions is a small Copy struct with a minimum and a maximum, and accepts checks whether a version lies in that inclusive range, written with two comparisons.

The imports include the serde derive traits, the OirModule and OrbitalSchema types, WriteOptions from the project file, and the process types Command, Stdio and ExitCode.

```mermaid
flowchart LR
A[orb] -->|describe| B[orb shell program]
A -->|generate| B
A -->|emit| B
B --> C[reply as JSON]
```

## Request and reply types
Lines: 48-213
ShellOption is one option a shell offers, with a name, description, an optional list of allowed values and an optional default. ShellDescription is what describe prints: the name, version, accepted IR versions, options, whether the shell needs the resolved program, whether it needs the served program composed with the http server, an optional path to a prebuilt web client, and an optional language problem. Fields marked with the serde attributes default and skip_serializing_if let older descriptions without a field still parse, which a later test checks.

GenerateRequest carries the IR version, the module, the optional resolved program, a list of lazy programs, the served program, the optional source path, the write options and a map of shell options. LazyProgram pairs a reference with a resolved program. GenerateResponse lists written files, warnings and next steps, and derives Default.

ShellFailure is the error type: a code and a message. It implements Display with a bracketed code, and implements std::error::Error with an empty body, which is enough since the trait has default methods. A From implementation converts a WriteError into a ShellFailure, passing a backend message through unchanged and turning other errors into text.

ShellReply and EmitReply are enums with an Ok and an Error variant, carrying a response or a failure. Rust enums with data are used here where other languages would use a result object with two nullable fields.

```mermaid
classDiagram
ShellDescription --> IrVersions : ir versions
ShellDescription --> ShellOption : options
GenerateRequest --> WriteOptions : write
ShellReply --> GenerateResponse : Ok
ShellReply --> ShellFailure : Error
```

## The shell side: ShellProgram and run
Lines: 214-341
description is a helper that builds a ShellDescription accepting exactly this core's IR version. written_files maps a generated output to the physical paths, using physical_relative_path from the project file, so the response lists real file locations.

ShellProgram is the trait a shell executable implements. describe and generate are required, language_problem returns None by default, and emit has a default body that returns an error with the code ORB_SHELL_EMIT_UNSUPPORTED. The functions check_ir, handle and handle_emit take a &dyn ShellProgram, a trait object, so one function serves any shell without being generic. check_ir compares the request's version against the description and builds a long message. handle chains the check and the generation with and_then, and turns the result into a ShellReply.

read_request is generic over T with the bound serde::de::DeserializeOwned, which says T can be built from the input without borrowing from it. It reads all of standard input and parses with from_deep_json, re-exported from json_value. reply_exit prints the reply as JSON and returns the ExitCode.

run is the main of a shell executable. It initializes logging, leaks the version string with Box::leak to get a &'static str, registers the host release, then matches the command line arguments as a slice. Slice patterns such as [cmd] if cmd == "describe" match by length and content. Unknown arguments print usage and return code 2.

```mermaid
sequenceDiagram
participant O as orb
participant R as run
participant P as ShellProgram
O->>R: generate request
R->>P: describe and check IR
R->>P: generate
P-->>R: response or failure
R-->>O: reply on stdout
```

## Finding and calling a shell
Lines: 342-587
platform maps the operating system and architecture constants to a package suffix with a match on a tuple, with a last arm that binds the OS name. shell_binary and shell_package build the binary name and the npm package name.

find_shell builds a Program record, which has a binary name, an environment variable, a package and a label, and calls find_program. find_program tries three places in order: the environment variable, a file beside the given directory, and the installed platform package. A found variable that is not a file gives an error. The package search resolves the meta package first, then looks for the platform package beside it, and falls back to the start directory, using Option's and_then and or_else. It then looks up the binary in the package's bin map and returns an error naming the package if it is missing, or a message suggesting orb add.

describe runs the binary with the describe argument and parses its output. exchange is generic over a request type that implements Serialize and a reply type that implements DeserializeOwned. It spawns the child with piped standard input and output, writes the request in an inner block so the stdin handle is dropped and closed, waits for the output and parses the reply. Closing the pipe is how the child learns that the input has ended. invoke and invoke_emit wrap exchange with the right arguments and unwrap the reply enum.

ship_kernel_beside_program copies a native add-on file into the output's kernel folder, and ship_kernel_from does the work with explicit directories so it can be tested. It looks beside the executable first and then in the installed orb package. A missing file returns a note as Ok of Some text, not an error, which the comment explains.

## Tests for the protocol
Lines: 588-900
The tests module starts with deep JSON tests. They parse a request nested four thousand levels deep, which the default parser would reject, check that a shallow one still parses, and check that malformed or trailing text is refused.

Fake and Emitter are small implementations of ShellProgram. Fake defines only describe and generate, so it uses the default emit, and Emitter overrides emit. Tests check that the language problem and the web client ride the description and are absent when none exist, that emit returns files in memory, that a shell without emit refuses by code, that the version check comes first, and that a request outside the accepted range never reaches the shell. A local struct inside a test, PreviousShell, panics in generate to prove it is not called.

A round trip test serializes a request and a reply to JSON and parses them back. The find tests create temporary packages under the system temp directory and check that an installed platform package provides the shell and that a program beside the running binary wins. Tests marked cfg(unix) use symbolic links to model a pnpm project where the platform package sits beside a meta package in the store.

## Resolution tests and shipping the kernel
Lines: 901-960
The pnpm helper creates a store directory, the platform package and a meta package, and optionally links the meta package into the project. The first test checks that the platform package is found from its meta package. A control test checks that a package stranded in the store, with no link, is reported as not installed. Another checks that a missing shell produces a message naming the package to add.

The next tests check the error conversion. A backend refusal passes its message through unwrapped, while an io failure keeps its text. A last small test checks that a binary that does not exist yields the not runnable code.

## How the crate uses the file
Lines: 961-1008
The last test, named after a gap code, checks ship_kernel_from. With nothing installed it returns a note that the add-on is not beside the shell program. After a package with the add-on is created in the store, it returns None and the file is copied into the output's kernel folder.

The rest of the crate uses this file in two directions. Shell executables call run with their ShellProgram. The orb program calls find_shell, describe, invoke and invoke_emit. The project file in the same module calls ship_kernel_beside_program and uses written_files and physical_relative_path with this file. Which crates define the shell programs is defined outside this file.

```mermaid
flowchart LR
A[find shell] --> B[describe]
A --> C[invoke]
A --> D[invoke emit]
C --> E[exchange]
D --> E
```
