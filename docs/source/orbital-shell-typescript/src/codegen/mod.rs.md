## What this file is for
Lines: 1-12

This is the module root of the codegen directory in the TypeScript shell. Its doc comment says the module provides code generation utilities for compiling S-expressions and other Orbital constructs to TypeScript.

Three modules are declared. handler_header is pub, so other crates and modules can reach it. service is private, written as a bare mod, but its contents are re-exported with a glob pub use. ts_ident is pub. A glob re-export flattens a private module's public items into the parent, which keeps the file layout out of the public paths.

The theme items client_themes, generate_theme_css, theme_font_imports and ClientTheme are re-exported from orbital_core_base::theme, so callers in this crate use the short path. A pub(crate) use of ts_member_name from ts_ident makes that helper visible across the crate without making it public to users.

```mermaid
flowchart LR
A[codegen] --> B[handler_header]
A --> C[service]
A --> D[ts_ident]
A --> E[theme re-exports]
```

## How the crate uses it
Lines: 12-12

lib.rs re-exports generate_theme_css, theme_font_imports and core_value_imports_clause from here. The backend modules, defined elsewhere in the crate, reach ts_member_name and the service helpers through this file.
