## What this file is for
Lines: 1-6
This file is a compatibility shim. Its header says the trait to orbital mapping is now owned by the runtime's ui module, and that this re-export is kept for backward compatibility during the POC. It holds no logic of its own.

## The re-export
Lines: 7-10
The export statement forwards two names from the sibling runtime module: the function buildOrbitalsByTrait and the type ResolvedPageTraits. The inline type keyword marks the second as type-only, so it is erased at compile time. A re-export lets old import paths keep working while the definition lives in one place. What buildOrbitalsByTrait does and what a ResolvedPageTraits holds are defined elsewhere, not in this file.

```mermaid
flowchart LR
A[orbitalsByTrait] --> B[runtime module]
B --> C[buildOrbitalsByTrait]
B --> D[ResolvedPageTraits]
```

## How the crate uses it
Lines: 10-10
Renderer code that still imports from this path gets the runtime's definitions. Removing the shim later means updating those imports to the runtime module, since nothing here would change the behavior.
