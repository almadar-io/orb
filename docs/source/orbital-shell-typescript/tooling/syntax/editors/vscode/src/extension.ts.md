## What the extension does
Lines: 1-23
This file is the entry point of the Almadar VS Code extension. It starts the orb-lsp language server, the same one the Zed extension uses, and connects to it with the vscode-languageclient library to show validation diagnostics. Syntax highlighting comes from separate TextMate grammars and is not in this file.

It imports the vscode API, the path module, and four names from vscode-languageclient/node: LanguageClient, LanguageClientOptions, ServerOptions and TransportKind. A module-level variable named client holds the single client instance and is declared with let, because it is assigned later.

## activate
Lines: 24-66
VS Code calls the exported function activate once when the extension is first needed, passing an ExtensionContext. The function creates a log output channel and finds the bundled server file at dist/server.js inside the extension folder. The comment says the server is bundled into the extension itself, so no external node_modules are needed.

ServerOptions has a run and a debug configuration. Both use the same module, the stdio transport, and the execArgv flag experimental-vm-modules for Node. LanguageClientOptions limits the client to files with the orb or lolo language. A new LanguageClient is built from an id, a display name and those two option objects. Calling start returns a Promise, and then and catch log success or failure through the channel. Promises represent a value that arrives later, and catch handles a rejection. Finally the client is pushed into context.subscriptions, so VS Code disposes of it when the extension unloads.

```mermaid
sequenceDiagram
VSCode->>activate: ExtensionContext
activate->>LanguageClient: new with options
LanguageClient->>Server: start over stdio
Server->>LanguageClient: diagnostics
```

## deactivate
Lines: 67-71
The exported function deactivate returns Thenable of void or undefined. If no client was created it returns undefined, otherwise it returns the promise from client.stop, so VS Code waits for the server to shut down. The esbuild script in the same folder bundles this file into the single output the editor loads.
