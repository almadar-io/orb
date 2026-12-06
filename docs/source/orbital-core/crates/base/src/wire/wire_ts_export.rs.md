## What this file is for
Lines: 1-60
This file writes TypeScript types by hand for the wire types that cannot be derived. The crate generates TypeScript with the ts_rs crate, which provides a TS trait. Most types derive it, but some are self-referential or have a shape the derive cannot express, so this file implements the trait itself. It is a small file with no module comment, and it imports the types it covers, such as ClientEffect, DispatchMode, ResolvedTheme, RowPredicate and Value, plus the ts_rs Config, TypeVisitor and TS names.

The macro_rules block declared_by_hand takes a Rust type, an exported name, a right-hand side as a string literal and an optional bracketed list of dependency types. It expands into an impl of TS for that type. The associated types WithoutGenerics and OptionInnerType are set to Self. name and inline return the exported name. decl formats a TypeScript type declaration from the name and the text. decl_concrete forwards to decl. output_path builds a file name at compile time with the concat macro. visit_dependencies calls the visitor on each listed dependency, using the nested repetition syntax, so the generated file imports the types it refers to. A declarative macro writes the same impl once and stamps it out for each type.

```mermaid
flowchart LR
A[declared_by_hand] --> B[TS impl]
B --> C[name and decl]
B --> D[output_path]
B --> E[visit_dependencies]
```

## The hand-written types
Lines: 50-83
The value type gets its own impl of TS, written out in full: its name and inline form are both JsonValue, because the comment says the evaluator value serializes as plain JSON and the core package calls that JsonValue.

The macro is then used four times. ClientEffect becomes a union of tuple types: render-ui, navigate in several arities, navigate-back and host-ask with or without a completion, which lists NavigateOptions and HostAskCompletion as dependencies. DispatchMode becomes a union of three string literals. ResolvedTheme becomes an object type with a key, a base, a light or dark mode and tokens. RowPredicate becomes a tagged union with one member per kind and a recursive reference to itself, and lists RowCompareOp as a dependency. The row_set module's comment points to this file for exactly that reason.

The rest of the crate does not call this file's code at run time. It only matters when the ts-export feature generates bindings, and the types it names are defined in other modules.
