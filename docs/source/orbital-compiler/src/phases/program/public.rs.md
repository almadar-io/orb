## What this file is for
Lines: 1-4
This tiny file re-exports two functions from the base crate's project module, copy_public and resolve_public_dir. It supports the `public "./public"` declaration of a program, which names a folder beside the program that is copied unchanged into the root of the built site. Typical contents are logos, favicons and downloadable installers.

The only item is a pub use statement. A re-export makes names from another crate appear as part of this module's own public path, so callers inside the compiler can reach them through phases::program::public without knowing that the implementation lives in orbital_core_base. The functions themselves are defined there, not here.

```mermaid
flowchart LR
A[public module] --> B[copy_public]
A --> C[resolve_public_dir]
```

Other compiler code that builds a site calls these two functions through this path. The file adds no logic of its own.
