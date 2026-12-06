## What this file is for
Lines: 1-3
This module file declares the submodules of the core templates renderers in the TUI crate. Its doc comment says core templates renderers. It has no code of its own, only module declarations.

Each pub mod line tells the compiler to load a file of the same name from this folder and expose it as a public child module. The first lines name auth_layout and counter_template.

```mermaid
flowchart LR
A[templates] --> B[auth_layout]
A --> C[counter_template]
A --> D[2 more modules]
```

## The module list
Lines: 4-7
The remaining lines declare dashboard_layout and generic_app_template. That makes four modules in all. Marking a module pub makes it visible outside this folder, which is how the register module can import the renderer types by path. Modules and visibility are how Rust builds a tree of code and decides what other code may reach.

```mermaid
stateDiagram-v2
[*] --> Declared
Declared --> Compiled : file exists
Compiled --> Visible : pub mod
```

## How the crate uses it
Lines: 7-7
The core components module and its register file import the four template renderer types through these module names. Of the four, dashboard_layout is hand written and the others are generated. Those files are defined elsewhere.
