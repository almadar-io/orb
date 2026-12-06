## What this file is for
Lines: 1-8
This module file is the entry point of the core components folder in the Dioxus renderer. Its doc comment says it mirrors the core components folder of the web almadar-ui package, so the native and web trees have the same layout.

It contains only mod declarations. A pub mod line makes a child module and exposes it to code outside, and each name points to a file or folder with that name. The register module holds code that adds the renderers to a registry. The atoms, molecules, organisms and templates modules hold one renderer per pattern at each level of the design hierarchy. Their contents are defined in their own files.

The parent module, defined elsewhere, includes this module, and the register function in it is what a registry setup would call to make all the core patterns available.

```mermaid
flowchart LR
A[core] --> B[register]
A --> C[atoms]
A --> D[molecules]
A --> E[organisms]
A --> F[templates]
```
