## What this file is for
Lines: 1-18

This is the root of the orbital_shell_typescript library crate. It generates TypeScript code for a React client and an Express server, according to its doc comment. The file itself holds no logic, only module declarations and re-exports.

The inner attribute allow unexpected_cfgs at the top silences the compiler warning about unknown cfg names, which applies to the whole crate because it is written with an exclamation mark.

Modules: backend, codegen and shell are private, written as plain mod. pattern_registry and shell_program are pub. Private modules hide the file layout; the pub use lines choose what the outside world sees.

```mermaid
flowchart LR
A[lib] --> B[backend]
A --> C[codegen]
A --> D[shell]
A --> E[pattern_registry]
A --> F[shell_program]
```

## Public surface
Lines: 14-18

The re-exports are the crate's API. From backend::kernel_host come client_program_orb and client_runtime_files. From backend come classify_oir_type, EntityFieldInfo, ExtraComponentMapping, TypeProjection and TypeScriptBackend, the main generator. From codegen come core_value_imports_clause, generate_theme_css and theme_font_imports. From shell comes express_shell.

Re-exporting with pub use means a user writes orbital_shell_typescript followed by the item name, while the item stays defined in its own file. The chrome shell crate imports generate_theme_css and theme_font_imports from this root, which shows the surface in use.

## How the crate uses it
Lines: 18-18

Other crates build the shell with express_shell and generate code with TypeScriptBackend; the shell_program module exposes the crate through the shell protocol. The definitions are in backend, codegen and shell, which this file only names.
