## What this file is for
Lines: 1-8

This file is one line of code: a glob re-export. The doc comment says it re-exports the single canonical embed of the pattern registry in orbital_core::language::pattern_registry. The component mapping, event contracts and pattern registry data live once in orbital-core, and this shell reads them through this module, so call sites that use crate::pattern_registry keep working.

The statement is pub use orbital_core_base::language::pattern_registry with a star, which brings every public item of that module into this one. A glob re-export is a way to keep an old path alive after the code moved upstream, which avoids duplicate copies of data.

```mermaid
flowchart LR
A[orbital core base] --> B[pattern_registry]
B --> C[shell call sites]
```

## How the crate uses it
Lines: 8-8

lib.rs declares this module as pub, so other crates can use the registry through the shell crate as well. What the registry contains is defined in the core base crate, not here.
