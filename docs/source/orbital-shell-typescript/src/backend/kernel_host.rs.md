## What this file is for
Lines: 1-35
This Rust module is the kernel-hosted output of the TypeScript shell. The header says the app's execution is the kernel: the server is the template's fixed host over the native kernel add-on, which answers every ask itself, and the client hands the resolved schema to the UI renderer under a KernelEngineProvider. It sits in the backend module of the orbital-shell-typescript crate and starts with a glob import, use crate::backend::star, which brings every public or crate-visible name from the parent module into scope.

SHARED_DISPATCH is a const string slice, a &str, written as a raw string literal, r followed by hash quote, so the TypeScript text inside needs no escaping. It is the source of the generated dispatch.ts file: an interface DispatchPushItem for the frame a host-run dispatch pushes to the tab that asked. content_named is a private function that hashes a body with sha256_hex from the core base crate and formats a path of the form assets, stem, the first sixteen hex characters of the hash, and an extension. Slicing a string with an index range works here because hex is ASCII. A file named by its content can be cached as immutable.

## Client runtime files
Lines: 37-75
client_runtime_files is a public function. It takes a reference to an OirModule, a language code and an optional program text, and returns a Vec of path and content pairs. A match on the language picks the locale and direction, with an underscore arm as the default. It paints the module's themes, calls the codegen's client_themes, and builds the manifest with the serde_json::json macro, a macro that writes a JSON value in literal syntax.

The mutable manifest is then extended. If a program was given, it gets a content-named path under assets, the manifest records it by index assignment, and the pair joins the assets vector. The if let Ok pattern does the same for the installed language bundle only when reading it succeeded; Result is Rust's error-handling type and if let matches one variant. Finally it builds the file list with client.json, themes.css and the assets, using vec! and extend.

```mermaid
flowchart LR
A[OirModule] --> D[client_runtime_files]
B[program text] --> D
C[language bundle] --> D
D --> E[client.json]
D --> F[themes.css]
D --> G[assets]
```

## The client program
Lines: 77-107
client_program_orb returns serde_json::Result of a String. It converts the schema to a canonical value, using map_err with serde::ser::Error::custom to fit the error type, and uses the question mark operator, which returns early with the error. It looks up the environment variable name a program declared for its server origin and reads it with std::env::var, using and_then and ok to turn a Result into an Option. Then it projects the client program with runs_on::client_program, adds the origin, and writes it with shared definitions, as the TypeScript readDefsJson reads back.

with_origin_from_env takes the client value by value as mut, and an Option of String. A let else statement trims trailing slashes and drops an empty origin, returning the client unchanged otherwise. It then reaches into the underscore metadata object with entry and or_insert_with, and inserts serverOrigin only if absent, so a literal origin in the program wins, citing EXEC-ENDPOINT-5. The cfg(test) function that follows converts through a core value for the tests.

## The backend methods
Lines: 109-188
The impl block adds crate-visible methods to TypeScriptBackend, a type defined elsewhere in the backend module. generate_shared_index_kernel calls the base index generator and creates a new InternalFile with the dispatch export appended. generate_shared_dispatch returns an empty Vec unless a browser schema exists, otherwise one file. generate_served_program serializes the served schema to a canonical JSON string; the let else lines return an empty vector on any failure.

generate_kernel_client builds the client's files under packages/client/public from client_runtime_files, mapped with a closure, and adds lazy program files only when a program exists. generate_lazy_program_files loops over browser_lazy and writes each page's program at its orbRef path. kernel_host_warnings builds a Vec of warning strings for a missing schema, a missing served program and an unreadable language bundle.

```mermaid
classDiagram
TypeScriptBackend --> InternalFile : generates
TypeScriptBackend ..> client_runtime_files : uses
TypeScriptBackend ..> client_program_orb : uses
```

## Tests
Lines: 190-453
Four test modules follow, each marked with cfg test so they compile only for tests. client_theme_tests checks that client.json names the program and language under content-hashed paths, that the name follows the content, that a missing program leaves no program key, and that the default and declared themes match the themes.css rules. lazy_client_tests builds a backend with struct update syntax, the double dot default form, and checks each lazy program lands at its orbRef path. client_program_tests checks which keys the client projection drops and keeps, that protocol-only orbitals are not projected, that operator sites, dispatch facts and the protocol table travel with the program, and that canonical_json sorts keys at every depth. origin_from_env_tests checks that the environment origin is written and that a literal origin wins. Each test with the word control in its name checks that the opposite case still behaves.

## How the crate uses it
Lines: 453-453
The shell program elsewhere in the crate calls these functions and methods when it generates a kernel-hosted app, and the command-line tool writes the client runtime files into the client's public folder.
