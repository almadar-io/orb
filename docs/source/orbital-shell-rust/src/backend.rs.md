## What the file is for
Lines: 1-34
This file defines the Rust code generation backend of the Rust shell. Its doc comment says it generates Rust source from an Orbital Intermediate Representation module, the OirModule from orbital_core. The backend is the half of the shell that decides which files are produced, while shell.rs is the half that copies the project template.

The imports bring in five generator functions from the sibling codegen module, and the Backend trait, GeneratedFile, GeneratedOutput and ShellMode from orbital_core::generate. RustRenderer is a public enum with two variants, All and Tui. It derives Debug, Default, Clone, Copy, PartialEq and Eq. The Default derive needs to know which variant is the default, and the attribute default on All says so. Copy makes the enum as cheap to pass as an integer, because it has no data.

The impl block gives the enum two associated constants: OPTION, the name of the shell option, which is renderer, and VALUES, an array of two string slices. Their type is a reference with the static lifetime, which means the text lives for the whole program, as string literals do. The parse function turns text into Option<Self> with a match: all and tui map to Some, anything else maps to None, so the caller decides what to do with an unknown value.

```mermaid
classDiagram
RustRenderer <|-- All
RustRenderer <|-- Tui
```

## The backend struct and its helpers
Lines: 35-72
RustBackend is a struct with one private field, terminal_program, an Option<String>. The comment explains it: when it holds the resolved program JSON, the backend generates a standalone terminal binary that embeds that program, and when it is None the backend generates the full project. It derives Debug, Default and Clone, and the Default derive makes the empty case None.

new calls Self::default, and terminal takes the program string and builds the struct with Some. Two constructors with different names make the two modes readable at the call site.

generate_terminal is a private function that returns a GeneratedOutput with two files: program.orb holding the program text, and src/main.rs from generate_tui_standalone_main. GeneratedFile::new takes a path and a content String, and the warnings list is empty. The vec! macro builds the vector.

client_bins returns the three client entry points of the full project as GeneratedFile values: the desktop, terminal and game binaries under src/bin, each produced by a function of the codegen module. Keeping this in one function means the full and client modes share the same list.

```mermaid
flowchart LR
A[RustBackend] --> B[generate terminal]
A --> C[client bins]
C --> D[desktop]
C --> E[terminal]
C --> F[game]
```

## Implementing the Backend trait
Lines: 73-100
Backend is a trait defined in orbital_core. RustBackend implements three methods. generate has a default way of working: it calls generate_with_mode with ShellMode::Full. generate_with_mode is where the logic is. If the backend holds a terminal program, it returns generate_terminal at once. The let binding inside the if uses the pattern Some(program) on a reference, so the String is borrowed, not moved out of self.

For the full project, the code builds a mutable vector of files. If the mode is not Client it adds the host entry, src/main.rs from generate_server_main. It then extends the list with the generated model files from the crate's models module, which takes the module and returns a list of files. If the mode is not Server it adds the client binaries. ShellMode is an enum compared with the not equal operator, which works because the enum derives PartialEq. The result is a GeneratedOutput with the files and no warnings. name returns the static string rust.

The effect is that Full gives the host, the models and the clients, Server gives the host and the models, and Client gives the models and the clients.

```mermaid
stateDiagram-v2
[*] --> Terminal : terminal program set
[*] --> Full : mode full
[*] --> Server : mode server
[*] --> Client : mode client
```

## The tests and how the crate uses the backend
Lines: 101-238
The test module imports the parent and builds a small OirModule with one User entity and one email field, using OirModule::new, OirEntity::new and OirField::new. The first tests check the backend name and the exact list of paths for the default mode: the host entry, the three generated model files, and the three client binaries. Comparing a Vec of string slices with an array is allowed because the comparison traits are implemented for both. Server mode must omit the client binaries and client mode must omit the host entry but keep the models. full_mode_matches_generate puts both lists of paths into HashSets and compares them, which ignores order.

The terminal test is longer. It writes a real project in a temporary folder named with the process id, using write_project from orbital_core::project with the RustShell for the Tui renderer, the terminal backend and WriteOptions that copy the template. It then asserts that no file under src/bin was generated and that no server file was, reads the manifest and checks that it names none of dioxus, wgpu, orbital-server, axum or a bin table but does contain orbital-client-tui. It checks that the generated main embeds the program with include_str and carries no resolved.orb, server URL or port 3030, and that program.orb equals the input. The temporary folder is removed at the start and the end.

In the crate, lib.rs re-exports RustBackend and RustRenderer, shell.rs picks its template from the renderer, and the orbital compiler calls generate_with_mode through the Backend trait. The code generators and the models function are defined in other files.

```mermaid
flowchart LR
A[Test module] --> B[generate]
A --> C[server mode]
A --> D[client mode]
A --> E[terminal project]
```
