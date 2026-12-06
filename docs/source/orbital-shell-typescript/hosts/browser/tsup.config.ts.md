## The build configuration
Lines: 1-16
This file is the tsup build configuration of the browser host package. It imports defineConfig, which only types the config object, and exports the config as default. It is not part of the runtime code.

The entry object maps six output names to source files: index to src/index.ts, auth/index to src/auth/index.ts, storage/index to src/storage/index.ts, kv, page-facts and kernel-loader. Each key becomes its own bundle in dist, so a consumer can import the auth layer, the storage layer, the kv port, the page facts or the kernel loader through a subpath without loading the rest. The folder-style keys such as auth/index put the output in a matching folder.

The options are format esm only, dts true to emit type declarations, splitting true so shared code goes into common chunks instead of being duplicated across entries, and clean true to empty dist before each build. Because clean wipes dist, nothing else should read the package's dist while it builds.

```mermaid
flowchart LR
A[tsup config] --> B[6 entries]
B --> C[dist bundles]
A --> D[dts]
```

The package manifest, defined elsewhere, points its export map at those outputs. No other source file imports this config.

```mermaid
flowchart LR
A[src files] --> B[tsup]
B --> C[ESM output]
B --> D[Type declarations]
```
