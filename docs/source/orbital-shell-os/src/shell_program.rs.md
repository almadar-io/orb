## What this file is for
Lines: 1-35
This file makes the Orbital OS shell a program that speaks the shell protocol from orbital_core_base::shell_protocol. OsProgram is a unit struct with no fields. Three public constants describe what gets written: TEMPLATE is the folder name sel4-root-task, PROGRAM_FILE is program.orb, and LANGUAGE_FILE is language.json. A const of type &str lives for the whole program.

The helper failed builds a ShellFailure with CODE_GENERATE_FAILED from a label and any error that implements Display. Taking impl Display is a generic argument: the function works with any type that can be printed. The function program_json reads the optional resolved schema from the request, turns a missing one into a CODE_BAD_REQUEST failure, converts the schema to a serde_json value, and serializes it as canonical JSON through orbital_core_eval::util::canonical_json. Canonical form means stable key order, so the output is the same each time.

```mermaid
flowchart LR
A[GenerateRequest] --> B[program_json]
B --> C[canonical_json]
C --> D[program text]
```

## Copying the template
Lines: 37-73
copy_tree copies a directory recursively. It takes borrowed Path references and a mutable Vec of written names, so the caller keeps ownership while the function appends. It creates the target folder, reads the entries, keeps only the ones that read correctly with filter_map, and sorts the paths so the order is stable. For each entry it recurses into a directory, or copies the file and records the path relative to the root with strip_prefix.

template_dir asks orbital_core_base::renderer_packs::shell_template where the sel4-root-task template is, passing the crate's manifest directory as the fallback. That function is defined in core.

## Implementing ShellProgram
Lines: 75-119
OsProgram implements ShellProgram. The describe method returns a description with the name os, the crate version, a true flag and no options. The generate method builds the program text and the language bundle, copies the template into the output folder, writes program.orb and language.json, and returns a GenerateResponse with the file list and next steps: build inside the seL4 container and boot with run-qemu.sh on QEMU's aarch64 virt board.

The emit method returns a GeneratedOutput holding only program.orb, with no template and no disk writes. A trait method returning Result lets each step fail with the question mark operator.

```mermaid
sequenceDiagram
participant C as Caller
participant O as OsProgram
participant D as Disk
C->>O: generate
O->>D: copy template
O->>D: write program and language
O-->>C: GenerateResponse
```

## Tests and use
Lines: 121-213
Three tests run against a small echo program. One checks that describe asks for the resolved program and not the served one. One runs generate into a scratch folder in the temp directory named with the process id and checks that program.orb, language.json, Cargo.toml, src/main.rs, build.sh and run-qemu.sh exist and are reported, and that the language bundle has core and std. The control test passes no resolved program and checks that the error code is CODE_BAD_REQUEST and nothing was written. The crate's binary calls this program, and the template files are defined in the templates folder.
