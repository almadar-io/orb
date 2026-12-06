## What this file is for
Lines: 1-12
This is the root of the utils module of orbital-cli. Its header says it holds shared command line utilities split out of main.rs during a module breakup, with the public surface preserved. It declares eight child modules with pub(crate) mod: bootstrap, desktop, detect, i18n, patterns, shell_programs, terminal and validation. The pub(crate) visibility makes each module visible anywhere in this crate but not outside it.

```mermaid
flowchart LR
A[utils] --> B[bootstrap]
A --> C[detect]
A --> D[patterns]
A --> E[5 more modules]
```

## Re-exports
Lines: 13-22
The use declarations lift chosen items up to the utils level so callers write crate::utils::detect_syntax instead of reaching into the child module. From detect it re-exports detect_syntax, parse_schema_auto, parse_schema_auto_anchored, typed_parse_error_to_json and InputSyntax at pub(crate), and parse_schema_auto_typed, parse_schema_auto_typed_with_map and TypedParseError with plain pub. A pub use makes an item part of the crate's public surface when the path to it is public.

From i18n it re-exports detect_language and translate_schema_content, and from patterns load_extra_patterns, load_project_patterns, load_services_registry and require_language_data. Items from bootstrap, desktop, shell_programs, terminal and validation are not re-exported, so callers name those modules.

## How the crate uses it
Lines: 1-22
The command handlers in orbital-cli import from this module for schema parsing, language handling and pattern loading. The module holds no logic of its own; it only organizes names and decides which are visible, a pattern common in Rust crates.
