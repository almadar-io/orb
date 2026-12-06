## What this file is for
Lines: 1-11
This is the build configuration of the logger package, for tsup, a TypeScript bundler. It imports defineConfig from tsup and exports a default configuration object. defineConfig is a helper that only gives the object type checking.

## The options
Lines: 3-11
The entry option lists two files, the package index and the timing file. Two entries mean two output bundles, which is why the timing module can be imported from its own subpath while the main entry stays free of Node built-ins. The format is esm only, dts true generates declaration files, clean true empties the output folder first, and sourcemap true writes source maps. splitting false keeps each entry self-contained, with no shared chunks, which suits a small package, and treeshake true removes unused exports.

```mermaid
flowchart LR
A[src index] --> C[tsup]
B[src timing] --> C
C --> D[esm bundles]
C --> E[declaration files]
```

The package's build script runs tsup, which reads this file by name. Compare the kernel package's config, which makes one entry for every source file and enables splitting.
