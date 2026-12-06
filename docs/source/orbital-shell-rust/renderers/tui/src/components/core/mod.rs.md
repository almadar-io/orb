## What this file is for
Lines: 1-2
This small file is the module root for the core pattern renderers of the terminal shell. Its doc comment says it mirrors the components/core folder of the web UI library, so each web pattern has a terminal twin.

## The child modules
Lines: 3-8
Each line is a pub mod declaration. A mod declaration tells the compiler to load a child module from a file or folder of the same name, and pub makes it visible to code outside this module. Five children are declared: register, atoms, molecules, organisms and templates. Their contents are defined elsewhere.

```mermaid
flowchart LR
A[core] --> B[register]
A --> C[atoms]
A --> D[molecules]
A --> E[organisms]
A --> F[templates]
```

## How the crate uses it
Lines: 8-8
The rest of the crate reaches every renderer through these paths, and the register module is where the renderers are presumably gathered. This file has no logic, only structure.
