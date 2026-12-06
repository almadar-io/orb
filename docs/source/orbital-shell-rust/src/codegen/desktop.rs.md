## The desktop client generator
Lines: 1-32
This file is one of four small code generators in the codegen module of the Rust shell. Its doc comment says it emits the src/bin/desktop.rs entry point: the Dioxus window this shell ships, in its renderers folder, over the app's server. It contains a single public function, generate_desktop_bin, which returns a String.

The body is a raw string literal, written with r followed by a hash and a quote. A raw string does not process escapes, so the Rust code inside it can contain quotes and backslashes freely, and the hash marks let the text contain a plain quote. The call to to_string at the end copies the borrowed literal into an owned String, which the backend stores in a GeneratedFile.

The generated program starts with doc comments that say how to run it, cargo run with the bin name desktop, and that it talks to the Orbital server, by default at 127.0.0.1 on port 3030, with the closed circuit event protocol. It imports ServerBridge and SyncServerBridge from orbital_core::client and an Arc. Its main returns anyhow::Result. It reads SERVER_URL from the environment, falling back to the default with unwrap_or_else, parses the program file resolved.orb into a schema, and takes the schema name as the window title. It builds the stylesheets with orbital_client_dioxus::styles::program_stylesheets, mounts the schema with a bridge that is wrapped in an Arc and cast to a trait object, converting a string error with map_err, and opens the native window.

```mermaid
flowchart LR
A[SERVER URL] --> D[SyncServerBridge]
B[resolved orb] --> E[schema]
D --> F[mount]
E --> F
F --> G[open window]
```
