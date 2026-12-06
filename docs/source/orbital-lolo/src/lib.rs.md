## What this file is for
Lines: 1-16
This is the root of the orbital-lolo crate. It holds the lexer, parser and lowering for the lolo surface language, a Lisp-flavoured notation for the orb JSON. The crate turns lolo source into an AST and lowers that into an OrbitalSchema from orbital-core, and the result feeds the compiler pipeline unchanged. The doc header points to the language spec documents. The inner attribute allow turns off two clippy lints crate-wide, for functions with many arguments and for enums with large variants.

A comment says directories under src are organizational only, and that every module keeps its flat public path through the path attribute.

## The module map
Lines: 18-56
The path attribute tells the compiler where a module's file lives, so pub mod ast with path syntax slash ast.rs makes the module path orbital_lolo::ast while the file sits in a folder. The modules fall into groups. Syntax holds ast, error, keywords and lexer. The L1 stages are lower, parser, unlower and program, where unlower goes back from schema to source. Check holds patterns_meta, registry and types for alias and type resolution against the installed language. Spans holds embeds, orb_json and source_map, side channels from the IR back to source. Tooling holds complete, format and reference, the generated language reference.

```mermaid
flowchart LR
A[syntax] --> B[parser]
B --> C[lower]
C --> D[OrbitalSchema]
E[check] --> C
F[spans] --> C
```

## Re-exports
Lines: 58-69
A set of pub use lines lifts the main items to the crate root: AST types, the error types LexError, ParseError, LowerError, TypeError and the umbrella LoloError, the formatter functions, the tokenizer functions, the lowering family, the parser entry points and the source map and unlower items. The lowering family has many names, such as lower_to_orb, lower_to_orb_with, lower_to_orb_with_prior and lower_to_orb_with_map, in combinations, because options, a prior schema for id reuse and a source map can each be added. Re-exports give callers a short path without moving the code.

## Convenience entry points
Lines: 71-117
parse_and_lower reads a file, wraps an IO failure in the LoloError Io variant with the path, and hands the source to parse_and_lower_str_at. The map_err call converts one error type into another with a closure. parse_and_lower_str uses the placeholder path input. parse_and_lower_str_with takes explicit LowerOptions instead of discovering installed behavior packages from the current directory.

LOLO is a constant naming the logging namespace from the base crate. traced_parse wraps parse_str in a debug span from the tracing crate, entered with in_scope, so logs from inside the parse carry the file name, and converts a parse error into LoloError Parse with the path. A span is a named period of time that log events attach to.

## Prior ids, discovery and source maps
Lines: 119-175
parse_and_lower_str_at tags errors with a real path, so messages read as file, line and column. parse_and_lower_str_with_prior reuses ids from a prior emitted schema so re-emits do not churn ids. lower_file lowers a file against the installed packages, through discovered_options from the lower module and registry::lower_live_file, so the contract check and the resolve share one lowering. parse_and_lower_str_with_prior_at is the base that the others call. parse_and_lower_str_with_map also returns a LoloSourceMap, which maps a JSON-pointer path in the resolved schema back to the source span.

All the functions return Result with the crate's LoloError, so callers use one error type. The other crates, the compiler and the orb command, call these entry points, and the types they use are defined in the modules listed above, not in this file.

```mermaid
sequenceDiagram
participant C as Caller
participant L as lib.rs
participant P as parser
participant W as lower
C->>L: parse_and_lower_str_at
L->>P: parse_str in span
P-->>L: Program
L->>W: lower_to_orb_with_prior
W-->>C: OrbitalSchema
```
