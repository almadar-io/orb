## What this file is for
Lines: 1-7
This file holds one function that prepares orbitals for the kernel. Its header explains that the kernel registers inline traits only. The orbitals a host runs therefore pass through core's inlineTraitRefs, which unwraps each trait wrapper of the form ref, config and _resolved, and folds its call-site config onto the trait's declared knobs.

## The import
Lines: 8-8
The file imports inlineTraitRefs and the type OrbitalDefinition from the core package. The type keyword inside the braces marks an import that is erased at compile time, so only the function remains at runtime. Both are defined in core, not here.

## The kernelOrbitals function
Lines: 10-12
kernelOrbitals takes a readonly array of OrbitalDefinition and returns a fresh mutable array. The readonly modifier on the parameter promises the function will not change the caller's array. The body is one delegation to inlineTraitRefs, so the rule for inlining lives in core and this wrapper only gives it a name for the web renderer.

```mermaid
flowchart LR
A[kernelOrbitals] --> B[inlineTraitRefs]
B --> C[OrbitalDefinition]
```

## How the crate uses it
Lines: 12-12
The web renderer's code that builds the schema for the kernel calls this function before constructing the kernel. That caller is defined elsewhere. Keeping the wrapper separate means the renderer has one place to change if the kernel's registration rule changes.
