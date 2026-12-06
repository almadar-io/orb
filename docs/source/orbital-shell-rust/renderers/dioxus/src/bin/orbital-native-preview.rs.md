## What this file is for
Lines: 1-27
This binary is the desktop preview of the Dioxus native path, which renders through Blitz. It takes a schema file, resolves it with the same pipeline as orb verify, seeds the singleton entities, and either opens a window or runs a scripted headless mode. The header documents the flags: css, theme, server, sign-in-site, events, event, capture-gpu and capture-scale.

The file is desktop only. On wasm32 the native module of the crate is compiled out, so the file ends with an empty main that keeps a build of all targets from failing.

```mermaid
flowchart LR
A[Flags] --> B[orb resolve]
B --> C[CSS stack]
C --> D[Headless run]
C --> E[Window]
```

## Parsing flags
Lines: 28-134
main starts by building a tracing filter from the environment with EnvFilter::try_from_default_env and falls back to info. It then keeps a set of mutable locals for the schema path, css paths, events, an optional GPU capture tuple, a capture scale, an export path, a theme and, under a cargo feature, a server URL. The feature attribute on a let statement shows conditional compilation of single statements.

The loop matches on each flag. Events from a comma separated list are split, trimmed, filtered and mapped into pairs of a name and an empty payload. The capture flag reads three values at once with a let else on a tuple of Option, and parses numbers with parse, ok, filter and expect, which turns bad input into a panic with a clear message. The sign-in-site and server flags behave differently depending on whether the native-sign-in and native-http features are enabled: with the feature they set state, without it they print an error and exit. Unknown flags starting with two dashes exit with status two, and the first bare argument becomes the schema path.

If no schema path was given, the usage text is printed. The chosen theme is stored in the THEME thread local.

## Resolving the program
Lines: 132-165
A temporary directory named with the process id receives the resolved program. orb_resolve_to returns the program as JSON text. A FileLazySource beside that file is placed in an Arc as a trait object of the core LazySource trait, so lazily loaded parts of the program can be found later.

When an export path was given, the code parses the JSON, converts the orbitals into a core Value, computes client program metadata through runs_on::client_program_metadata, and merges it under the metadata key with an entry call and extend. It also writes the language bundle as language.json beside the output, then writes the client program and returns. This is an export mode that never opens a window.

## Stylesheets and headless mode
Lines: 166-215
The CSS list is chosen by a three way rule: files from the command line win, otherwise a theme selects the preset stylesheets, otherwise the default stylesheets are used.

When events were given or a GPU capture was requested, the binary runs without a window. With the native-http feature and a server URL it parses the schema, creates a SyncServerBridge in an Arc and mounts against that server. Otherwise it calls shell::mount_core. Each event is fired through drive_event, and a GPU capture renders to a PNG at the requested size and scale. The final snapshot of state is printed as JSON on standard output, which makes the mode useful for scripted checks.

## Opening a window
Lines: 216-239
Without those flags the code builds a window title from the schema file name, parses the schema and starts the app. With a server URL it calls native::start_server, otherwise native::start with the lazy source, the CSS and the title. Both calls return a Result, and unwrap_or_else turns a failure into a panic with a message.

The file ends with the wasm32 stub. Other binaries in this directory, the catalog and swapstress, share the shell, app and styles modules but are separate entry points, and nothing in the crate calls this one.
