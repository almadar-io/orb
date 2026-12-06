## What this file is for
Lines: 1-13

This is the build configuration for the eslint tooling package, read by the tsup bundler. It imports defineConfig from tsup and exports a default call to it. defineConfig is an identity helper whose purpose is typing: it gives the options object its type so an editor can check each field.

The entry list names one source file, src/index.ts, which is the package's single entry point. The format is only esm, so the build emits ECMAScript modules, with no CommonJS output.

## Output options
Lines: 6-12

Several flags control the output. dts true asks for TypeScript declaration files. clean true empties the output folder before each build. sourcemap is false, so no maps are written. minify true shrinks the output. treeshake true removes unused exports. splitting false keeps the bundle from being divided into shared chunks, which is simple for a one-entry package. outDir is dist.

```mermaid
flowchart LR
A[src index ts] --> B[tsup]
B --> C[dist esm]
B --> D[dist types]
```

## How the package uses it
Lines: 13-13

The config is consumed only by the tsup command in the package's build script, defined in package.json elsewhere. Note that the rules in the sibling rules folder are plain JavaScript files in CommonJS style, while this config bundles a TypeScript entry, so the two parts of the package use different module styles.

```mermaid
flowchart LR
A[defineConfig] --> B[options object]
B --> C[build script]
```
