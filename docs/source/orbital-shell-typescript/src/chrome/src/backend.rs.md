## What this file is for
Lines: 1-26

This file is the code generator of the chrome-extension shell. A Chrome extension built from an Orbital program is not generated as application code: the resolved program is bundled as program.orb, and a small set of supporting files is written around it. This file produces those files, chiefly the Manifest V3 manifest.json, the theme stylesheets, and a handful of TypeScript glue modules for the service worker.

ChromeBackend is a struct with two fields: an optional resolved OrbitalSchema and a ChromeProgram, which is defined in program.rs and holds the facts the shell derived from the program. The constructor new wraps the schema in Some. The Option shows a Rust habit: absence is a value you must handle, not a null.

The imports pull the Backend trait and its output types from orbital_core_base, so this crate plugs into the shared compiler pipeline without depending on the compiler itself.

## Manifest helpers
Lines: 27-73

The function extension_version turns a semantic version into one Chrome accepts, which is one to four dot-separated integers. It splits on dash or plus using a char array as a pattern, takes the first piece, then filters segments that are empty or non-numeric. Iterator adaptors such as filter, take and collect chain lazily and run only when collect consumes them. If nothing survives it returns 0.0.0.

The function permissions builds a Vec of static string slices. Every extension gets sidePanel and storage, and the boolean facts on ChromeProgram add tabs, activeTab and identity. Returning &'static str means the strings live for the whole program, so no allocation or lifetime tracking is needed.

The function theme_files turns each ThemeDefinition into a CSS file through generate_theme_css and builds an index themes.css that imports each one, after any font imports from theme_font_imports. Both helpers come from the parent orbital_shell_typescript crate. The function takes a slice reference, so it borrows the themes without owning them.

```mermaid
flowchart LR
A[ChromeProgram] --> B[permissions]
A --> C[manifest]
D[ThemeDefinition] --> E[theme_files]
B --> C
```

## Constants and generated TypeScript
Lines: 75-155

A group of constants holds fixed text: the model hosts for on-device embedding, the content security policy that allows WebAssembly, and two versions of the embedder module, one real and one stub. Raw string literals written r#"..."# let the TypeScript contain quotes without escaping. The tuple constant KERNEL_WASM_ASSET pairs the source path of the kernel wasm file with its destination name, and LANGUAGE_BUNDLE_FILE names the language data file.

The function kernel_loader uses format! to produce the worker's kernel.ts. Doubled braces escape literal braces in format strings, and named arguments fill in the wasm and language names. The doc comment explains why: a Manifest V3 worker cannot call eval, so the wasm is fetched from the extension's own URL and compiled under the wasm-unsafe-eval policy.

The function secret_ports returns the credential-vault module as a String, and embedder_files decides which files exist. It matches on program.embeds_on_device with an if expression that yields a tuple, destructured by let into the embedder text and a mutable assets list. It always adds the kernel wasm asset, then returns four GeneratedFile values: embedder.ts, assets.json, secret-ports.ts and kernel.ts. The secret ports are real only if uses_credentials is set; otherwise a stub exporting undefined is written. The json! macro builds serde_json values from literal syntax.

```mermaid
flowchart LR
A[embedder_files] --> B[embedder.ts]
A --> C[assets.json]
A --> D[secret-ports.ts]
A --> E[kernel.ts]
```

## The manifest and the Backend impl
Lines: 157-230

The function manifest builds a serde_json Value. It starts with the fixed keys, then adds the description only if present with if let Some. Host permissions begin as the program's host patterns, add each egress pattern not already present, and add the model hosts when embedding is on. The content security policy is always set. Content scripts are written only when the program reads sites, so egress origins grant fetch access but never inject a script.

The impl Backend for ChromeBackend block implements the trait's generate method, which takes an OirModule and returns GeneratedOutput. It serializes the schema to canonical pretty JSON and matches on the Result: success pushes program.orb, failure pushes a warning instead of failing, so the trait is infallible here. The method then extends the file list with themes, embedder files and manifest.json. The trait's name method returns chrome-extension, and supports_browser_stored_entities returns true, which tells the pipeline browser-resident persistence is acceptable.

```mermaid
sequenceDiagram
participant P as Pipeline
participant B as ChromeBackend
participant M as manifest
P->>B: generate module
B->>M: build manifest
M-->>B: Value
B-->>P: GeneratedOutput
```

## Tests
Lines: 232-557

The test module is gated by cfg(test), so it is compiled only for cargo test. It builds ChromeProgram fixtures with struct update syntax, where the dots-and-name form copies the remaining fields from a base value. Tests check that the manifest carries the sites and permissions a program needs, that egress origins become host permissions exactly once, and that credentials produce the vault module without any client secret text.

Several tests use include_str! to read the worker.ts and finalize.mjs templates at compile time and assert facts about them, for example that the tab listener is registered before the kernel loads, because a stopped Manifest V3 worker wakes only for listeners added in its first turn. Others cover themes and extension_version edge cases.

## How the crate uses it
Lines: 557-557

The crate root re-exports ChromeBackend. The ChromeShell in shell.rs builds it with a resolved schema and the ChromeProgram that check_program in program.rs returned, then runs the pipeline's generate step. The helper functions are public so other parts, such as tests and the shell program, can reuse them.
