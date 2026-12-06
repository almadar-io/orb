## The build configuration
Lines: 1-11
This file is the tsup build configuration of the Chrome host package. tsup is a bundler built on esbuild, and defineConfig is an identity helper that gives the exported object its type, so editors check the options.

The entry map names two bundles: index from the package index, and content from the content-script file under the host folder. Two entries matter because the content script runs in pages and must be a separate file from the worker bundle. The format is esm only, and dts is true, so type declarations are emitted.

clean empties the output folder before each build, sourcemap is off, splitting lets the two entries share code in common chunks, and treeshake removes unused exports. The default export is what tsup loads.

```mermaid
flowchart LR
A[index entry] --> C[dist esm]
B[content entry] --> C
C --> D[type declarations]
```

## How the crate uses it
Lines: 11-11
The package build script runs tsup, which reads this file. Nothing else imports it.
