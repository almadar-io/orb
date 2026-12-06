## What this file is for
Lines: 1-64
This is the root module of the compiler's phases. Its doc comment describes the pipeline: parse, validate, enrich, inline and resolve into the Orbital IR. An inline comment gives the real order: parse, inline, compose, enrich, validate, reflect, resolve and nominalize, with lazy splitting a `uses lazy` import.

The module declares submodules with pub mod. Some of them sit in the program folder and are attached with the path attribute, which tells the compiler where a module's file lives when it differs from the module name. The embed_graph module is pub(crate), so only this crate sees it. Then pub use lines re-export the main entry points, such as parse_file, inline_schema, resolve_to_oir and validate_schema, so callers write phases::parse_file instead of a deeper path. The ValidationError type is renamed on the way out with as.

## Errors and the resolved mark
Lines: 65-125
CompilerError is an enum deriving Debug and thiserror's Error. Most variants wrap an error from one phase with the from attribute, so the question mark converts a ParseError, a validation error, an InlineError, a ComposeError, a ResolveError or an io error into it automatically. Reflection and Catalog hold strings. ResolvedContract has named fields and a message that tells the user to resolve again from source.

already_resolved checks whether a schema carries a resolved mark. If it does not, it returns false. If it does, check_resolved_mark compares the mark's type contract version with the TYPE_CONTRACT_VERSION constant of the base crate, and returns a ResolvedContract error when they differ. CompileResult is a type alias for Result with CompilerError.

```mermaid
classDiagram
CompilerError <|-- Parse
CompilerError <|-- Inline
CompilerError <|-- Resolution
CompilerError <|-- Reflection
CompilerError <|-- ResolvedContract
```

## Options and discovery
Lines: 126-214
CompilerOptions is a struct deriving Debug and Default. A comment explains why it is not Clone: discovery_error holds a DiscoverError that wraps an io error. Its fields cover skipping validation, comprehensive validation, enrichment, inline and compose settings, nominalize, the discovery error, service runtimes, the lazy cache and the lazy worker count.

from_env builds options with nominalize on, using struct update syntax with the rest taken from default. It reads the current directory, with an early return if that fails, discovers installed behavior packages and stores them in the loader config, or the error in discovery_error. It also adds the app scope when app_root finds a root. app_root takes an explicit value, ignoring an empty one, and otherwise walks cwd.ancestors() looking for a marker file.

## The resolve pipeline
Lines: 215-385
compile_file parses and then calls compile_schema_with_path, with a tracing span around each phase. The span is created by the tracing crate and entered, so logs show phase timing. compile_file_with_source reads one file but resolves imports against another path.

resolve_schema_with_path delegates to resolve_schema_with_inline, which is pub(crate) and takes an explicit inline config so a program and its lazy behaviors can share one session. It anchors relative uses, returns early for an already resolved program, stamps identity, runs inline, compose and enrich, carries theme definitions, records declared shapes, merges message catalogs when locales are declared, lowers raw callbacks to lambdas, and finally sets the resolved mark with the crate version from the env! macro. The map_err calls convert error types so the question mark works.

raw_callbacks_as_lambdas walks traits and edits transitions, ticks and listens through the edit closures, applying a core helper to each expression. resolve_compiled_program_with_path first clears lazy flags, resolves, normalizes fn shapes, and then folds reflection. The as_written helper stops before the fold, because validation should see the program as written.

```mermaid
flowchart LR
A[Parse] --> B[Inline]
B --> C[Compose]
C --> D[Enrich]
D --> E[Resolved mark]
```

## Compiling to OIR
Lines: 386-488
validate_for_compile runs the comprehensive validator against the baked service registry and the discovered packages. compile_schema_with_path is the main driver. It resolves the program, runs the structural validator unless skipped, and optionally runs the comprehensive pass, which only logs here and does not fail. It then folds reflection, resolves to an OirModule, fills in egress, credentials, inbound routes, OS grants and browser services, and runs nominalization when the option is on, logging its counters with tracing::debug. compile_json and compile_schema are thin wrappers around the same driver.

```mermaid
sequenceDiagram
Caller->>compile_schema_with_path: schema
compile_schema_with_path->>Validate: resolved schema
compile_schema_with_path->>reflect: fold describes
compile_schema_with_path->>resolve_to_oir: schema
resolve_to_oir-->>Caller: OirModule
```

## Tests and use
Lines: 489-722
The app_root tests check that an explicit root wins, that the nearest ancestor with the marker is used and that an empty value counts as unset. The other tests check that a tab-watch event address is validated in both the compile and standalone validators, that resolving stamps the program and a resolved program is returned unchanged, that a program resolved under another type contract is refused with a clear message, that raw callback bodies become lambdas in a real std behavior, and that installed std imports inline with no source path.

The CLI, the shells and the tests call these entry points: compile_file, resolve_schema_with_path and the lazy resolve functions. The submodules named here are defined in their own files.
