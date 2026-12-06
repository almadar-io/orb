## What this config is for
Lines: 1-21
This file configures the tsup build of the syntax package. It imports defineConfig from tsup, a file copy function from fs and resolve from path, and exports the config as the default export. defineConfig is an identity helper that gives the object type checking.

The entry is an object mapping output names to source files: index, prism-orb, colors and editor, the last coming from the editor folder's barrel. Using an object makes each entry a separate bundle with the chosen name. The format list has esm and cjs, so both module systems are supported. The other options turn on type declarations, clean the output folder, emit source maps, disable splitting and enable tree shaking, with output in dist.

The onSuccess hook is an async function that tsup runs after a successful build. It copies src/tokens.json into dist, because the package exports a tokens.json path and the registry file is a data file that tsup does not bundle on its own. The generate-tokens script writes the source copy, and the lolo grammar and nvim grammar modules resolve the file by package name at run time.

```mermaid
flowchart LR
A[Four entries] --> B[tsup]
B --> C[esm and cjs in dist]
B --> D[copy tokens.json]
```

The package scripts, defined elsewhere, run tsup with this config before publishing.
