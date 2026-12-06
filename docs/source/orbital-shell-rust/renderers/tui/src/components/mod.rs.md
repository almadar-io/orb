## What this file is for
Lines: 1-3
This is a tiny module file in the TUI renderer crate. Its doc comment says it holds component structured renderers mirroring almadar-ui/components, which means the Rust folder layout copies the folder layout of the TypeScript component library of the same name. That keeps the two trees easy to compare.

The single declaration pub mod core makes the core folder a public child module. Nothing else is in the file.

```mermaid
flowchart LR
A[components] --> B[core]
```

## The module tree below it
Lines: 3-3
The core module, defined elsewhere, holds the atoms, molecules, organisms and templates folders, and the register module that wires them all into a registry. Modules and visibility are how Rust turns a folder tree into a path tree, and pub makes a child reachable from outside.

```mermaid
stateDiagram-v2
[*] --> Declared
Declared --> Public : pub mod
Public --> [*]
```

## How the crate uses it
Lines: 3-3
The crate root presumably declares this module, but that file is defined elsewhere and is not shown here. The register function lives in the core module below this one.
