## What this config is for
Lines: 1-20
This file configures tsup, a bundler built on esbuild, for the language server package. It imports defineConfig and exports its result as the default export. defineConfig is an identity helper that gives the config object type checking and completion.

The entry is src/server.ts and the format is ES modules only. It also asks for type declarations, a clean output folder before each build, source maps, no code splitting, and the node 18 target. With splitting off the build produces one output file.

The noExternal list names the runtime dependencies that must be bundled into the output: the language server library, the text document library, the ws library, and the shell-web and core packages. The comment says this is needed so dist/server.js runs standalone for the VS Code extension and for the Zed install flow, with no sibling node_modules.

The banner adds a line to the top of the output that imports createRequire from the module package and defines a require constant. Bundled CommonJS code inside an ES module output may call require, and ES modules do not have it, so the banner supplies it from import.meta.url.

```mermaid
flowchart LR
A[src server.ts] --> B[tsup]
B --> C[dist server.js]
D[noExternal packages] --> B
```

The package scripts, defined elsewhere, run tsup with this file, and the launcher script and both editor extensions load the output.
