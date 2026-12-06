## What this file is for
Lines: 1-21

This is the main Vite configuration of the chrome-shell template. It builds two things: the side panel page and the service worker, which is an ES module worker. The imports are createRequire, path helpers, the React plugin and defineConfig.

The first comment explains a workaround for Manifest V3. The default build of onnxruntime-web uses dynamic import, which a service worker forbids, so the config resolves the package folder with a require function and aliases the package name to its embedded-factory bundle file, ort.bundle.min.mjs. The alias entry maps the name onnxruntime-web to a resolved path.

The config object has the React plugin, the alias, and a build section. outDir is dist and emptyOutDir is true, so each build starts clean. Rollup input names two entries: panel from panel.html and worker from src/worker.ts. The entryFileNames option is a function that gives the worker the fixed name worker.js, which the manifest refers to, and a hashed name under assets for everything else.

```mermaid
flowchart LR
A[panel html] --> C[Rollup]
B[worker ts] --> C
C --> D[dist]
```

## How the template uses it
Lines: 21-21

The content script is built by a second config, vite.content.config.ts, which does not empty dist, so both builds can share the folder. finalize.mjs then adds the manifest and kernel files.
