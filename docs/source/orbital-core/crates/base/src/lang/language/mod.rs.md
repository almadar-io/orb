## The language module root
Lines: 1-9
This file is the root of the lang::language module in the base crate. Its module comment says what the folder is: readers over the installed language data held by the language_data module, covering operators, services, patterns and their props, shared by the compiler and the shells. The data itself is installed from packages, so these modules read it and do not bake it in.

The body is six pub mod declarations: canonical_operators, field_stamp, pattern_props, pattern_registry, program_types and registry. Each makes the file or folder of that name a public child. The registry child has its own folder with binding_contexts, patterns and a service runtimes test file, described in other lessons.

The language idea is module declaration. A mod line without a body loads the module from the file with the same name, and pub makes the module part of the crate's public path, so callers write lang::language::registry. The file has no logic and no types of its own.

```mermaid
flowchart LR
A[language] --> B[registry]
A --> C[pattern_registry]
A --> D[pattern_props]
A --> E[canonical_operators]
A --> F[2 more modules]
```
