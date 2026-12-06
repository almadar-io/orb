## What this build script is for
Lines: 1-23
This script bundles the VS Code extension with esbuild. It is a CommonJS file: it loads esbuild with require and reads two flags from the command line, production and watch. A plugin object named esbuildProblemMatcherPlugin has a name and a setup function. The setup function receives the build object and registers an onStart hook that prints a start line, and an onEnd hook that prints each error with its file, line and column. This output format is what the editor's problem matcher reads to show build errors.

## The main function
Lines: 24-50
main is an async function. It creates an esbuild context from the entry point src/extension.ts, bundles everything into one CommonJS file at dist/extension.js for the node platform, marks the vscode module as external because the editor provides it at run time, minifies only in production, and writes source maps only outside production. In watch mode it calls ctx.watch to rebuild on change. Otherwise it rebuilds once and disposes the context. The final catch prints the error and exits with code 1.

```mermaid
flowchart LR
A[extension.ts] --> B[esbuild context]
B --> C[dist extension.js]
B --> D[watch mode]
```

The extension source in the same folder is the single entry point, and the package scripts, defined elsewhere, call this file for development and for release builds.
