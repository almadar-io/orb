## The build configuration
Lines: 1-11
This file is the tsup build configuration of the Node host package. defineConfig gives the options object its type. The entry map has four named bundles: index, OrbitalServerRuntime, kernelWorkspace and createProgramHandlers, each pointing at a source file. Naming extra entries lets consumers import those modules directly, and keeps the process-spawning one out of the main bundle.

The other options match the other hosts: esm output only, dts true for type declarations, clean to empty the output folder, no source maps, splitting to share chunks between entries, and treeshake to drop unused code.

```mermaid
flowchart LR
A[index] --> E[dist esm]
B[Server runtime] --> E
C[Workspace host] --> E
D[Program handlers] --> E
```

## How the crate uses it
Lines: 11-11
The package build script runs tsup, which loads the default export. Nothing imports this file.
