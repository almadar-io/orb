## What this file is for
Lines: 1-12

This is a placeholder barrel. The comment says the directory receives generated page components, route pages from the OrbitalSchema and layout components, and that its contents are overwritten by the compiler, so it must not be edited by hand.

The line with double braces and the name GENERATED_PAGE_EXPORTS is a template marker that the compiler replaces with real export statements when it writes the project. In the template itself it is only a comment. The last line, export with empty braces, makes the file a module so it is valid on its own even before any exports are inserted.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[compiler]
B --> C[pages index]
```

## How the template uses it
Lines: 12-12

vite.config.ts defines the alias at-pages for this folder, so generated code can import pages by that alias. The compiler step that fills the marker is defined elsewhere.
