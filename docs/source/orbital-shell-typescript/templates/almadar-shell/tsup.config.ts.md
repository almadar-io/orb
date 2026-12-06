## What this file is for
Lines: 1-13

This is the tsup configuration at the root of the almadar-shell template. tsup is a bundler built on esbuild that turns TypeScript into distributable files. The file imports defineConfig, a helper that gives the config object its type, and exports a default object.

The options: entry lists src/index.ts as the single input. format is an array with only esm, so the output is an ES module. dts true also emits TypeScript declaration files. clean true empties the output folder before each build. sourcemap is false, minify is true, treeshake is true, which removes unused exports, and splitting is false, so the build makes one file without shared chunks. outDir is dist.

```mermaid
flowchart LR
A[src index] --> B[tsup]
B --> C[esm bundle]
B --> D[declarations]
```

## How the template uses it
Lines: 13-13

The package scripts run tsup, defined in the template's package.json, which is not part of this file. The generated server and shared packages are built this way.
