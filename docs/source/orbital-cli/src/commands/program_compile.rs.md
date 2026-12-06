## What this file is for
Lines: 1-66
This file implements orb compile, and the generate form of program/eval. It lowers the program, validates it, and asks a shell to write the project. It sits in the commands folder of orbital-cli and pulls helpers from the crate utils module, the compiler crate's mixed module, and serde_json.

CompileRequest is a plain struct with a lifetime parameter, written CompileRequest with a tick a. It carries references such as path and output as borrowed data, so building a request copies nothing. A lifetime parameter names how long those borrows must stay valid. The fields cover the shell type, the mode, optional frontend and backend shells, a backend url, the renderer, patterns, dev logs, the host, an emit_orb path and a source path.

mixed_shell is a match over the ShellType enum that returns the compiler's MixedShell enum. Every variant is listed, so adding a shell without updating this function fails to compile. scratch_file takes a mutable Option of a TempDir and lazily creates one directory with Option::insert on first use, so one run keeps one scratch directory for all its files. generate_options builds GenerateOptions and returns anyhow::Result, where the question mark style of error handling turns any failure into one error type.

```mermaid
flowchart LR
A[CompileRequest] --> B[mixed_shell]
A --> C[generate_options]
C --> D[scratch_file]
```

## Choosing the program file and refusing invalid ones
Lines: 68-131
program_file decides which .orb file the compile reads. If the path ends in lolo, or detect_syntax says the text is lolo, it lowers the source with orbital_lolo parse_and_lower, serializes it with canonical_json and writes it either to the emit_orb path or to a scratch file. The if-else is used as an expression that picks between two functions, and map_err converts the lowering error into an anyhow error with a hint. For an .orb input it translates the i18n vocabulary and writes a scratch copy only when the text changed, otherwise it returns the original path.

refuse_invalid runs the same findings report that orb validate uses and bails with a message listing each error as code, path and message if any exist. The rule is that compile writes only programs that pass validate: the source first, then every .orb the shell wrote.

## The main compile path
Lines: 133-223
compile_run destructures the CompileRequest in one let pattern, taking every field by name. If a frontend or backend is set it hands off to compile_mixed. Otherwise it reads the file, resolves the compile path, and converts the CLI ShellMode into the compiler's ShellMode with a match.

A BTreeMap of shell options is filled step by step. A renderer name comes from clap ValueEnum, the TypeScript shell gets schemaLanguage, devLogs, host and projectPatterns, and a backend url is kept only for the TypeScript shell or for Android with the native GPU renderer. The host match has one arm, Kernel, which shows an exhaustive match.

It then validates the source, calls shell_programs::generate, validates each generated .orb, and bundles remote files with fetch_bundled_files. It returns a CompileReport with lines, a file count, warnings and next steps. The generate call itself is defined elsewhere, in the utils shell_programs module.

```mermaid
sequenceDiagram
participant C as compile_run
participant P as program_file
participant V as refuse_invalid
participant G as shell_programs
C->>P: lower or copy program
C->>V: validate source
C->>G: generate project
G->>C: files written
C->>V: validate each orb
```

## Bundling remote files
Lines: 225-263
fetch_bundled_files looks for a bundle-files.json among the files the shell wrote. It parses it into BundledFiles, then downloads each listed url and writes the bytes beside the list, creating parent folders. A file that cannot be fetched fails the compile, so the app carries the bytes instead of fetching at start.

The fetch parameter is a dyn Fn reference, a trait object that takes a url and returns bytes or a string error. This lets the production code pass fetch_url while a test passes a fake. fetch_url uses ureq and matches on its Error enum to turn a status or transport failure into a short string.

## Mixed compilation
Lines: 265-355
compile_mixed handles separate frontend and backend shells. It first asks mixed::refuse_pair whether the pair is allowed and bails with the refusal, then validates the program. A for loop walks over an array of tuples, one per leg, with Client mode for the frontend and Server mode for the backend, and uses let-else to skip an absent leg.

Each leg gets its own output subfolder and generated files are validated again. When both legs exist it writes docker-compose.yaml and a frontend .env from the mixed helpers, and collects the run steps as next steps. Those helpers live in the compiler crate and are not shown here.

## Tests
Lines: 357-470
The test module checks that bundled files are written beside their list and a failed fetch fails the compile, using a closure as the fake fetcher. It spawns sixteen threads to show scratch files never collide and are removed on drop, which shows RAII cleanup through TempDir. It checks that one run keeps one scratch folder, that mixed mode refuses a Chrome extension and an Android backend before reading the program, and that program_file lowers lolo or copies an orb through.

```mermaid
flowchart LR
A[compile_run] --> B[compile_mixed]
A --> C[fetch_bundled_files]
A --> D[program_file]
D --> E[scratch_file]
B --> D
```

## How the crate uses it
Lines: 470-470
The doc comment says compile_run serves orb compile and the generate form of program/eval; its callers are defined elsewhere in the crate. A caller builds a CompileRequest and receives the CompileReport. The file also calls crate::commands::dev::scratch_dir for its temporary folders, so it depends on the dev module in this same folder.
