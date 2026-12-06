## What this launcher is for
Lines: 1-14
This is the command-line entry point of the Orb language server package. It is a tiny launcher with a node shebang line, so it can run directly or through npx. The comment says the server validates by running the orb validate command with JSON output, which is the CLI from the @almadar/orb package, and maps the reported diagnostics back to positions in the original file.

The only code is a dynamic import of the built server module from the dist folder. A dynamic import is an expression that returns a promise and loads an ES module at run time, so this plain script can start an ES module bundle. Loading the module starts the language server, which reads standard input and output. The Zed extension runs this file with Node, and the server it loads is built from the server source in the same package.

```mermaid
flowchart LR
A[Editor] --> B[orb-lsp.js]
B --> C[dist server.js]
C --> D[orb validate]
```
