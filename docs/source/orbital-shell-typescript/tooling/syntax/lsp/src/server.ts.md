## What this file is for
Lines: 1-70
This is the Almadar Orb language server. It speaks the language server protocol over standard input and output, and validates .orb and .lolo files by running the orb validate command with JSON output, then maps each finding to a position in the original file. The header gives the flow: file text goes to a temp file, orb validate runs, the JSON is parsed, each finding is placed at the span the CLI reports, and diagnostics are published.

The imports bring in the connection and document helpers from vscode-languageserver, the text document class, the diagnostic function, the preview server, the pure binary resolver under an alias, the completion and hover helpers, and node child_process, path, fs and os. DEBOUNCE_MS is 500. The module creates a connection with all proposed features and a TextDocuments manager. Module-level variables hold the debounce timers as a Map from URI to a timer, the workspace root, the orb path from initialization options, and one PreviewServer. This file runs as a program, so its top-level code is the setup.

## Initialization and capabilities
Lines: 71-118
onInitialize receives the client parameters. It sets the workspace root from the root URI, decoded, or the older root path. It reads initializationOptions and accepts orbBin only if it is a string. The preview server starts without blocking: its Promise is chained so that when it is ready the log shows the preview address and all open previewable documents are pushed to it. A catch logs a failure.

The returned capabilities say the server wants full text sync, offers completion with trigger characters, and provides hover. The custom request almadar/previewUrl returns the preview address, pinned to a document when a URI is given and in follow mode otherwise.

```mermaid
sequenceDiagram
Editor->>Server: initialize
Server->>PreviewServer: start
Server->>Editor: capabilities
Editor->>Server: previewUrl request
```

## Resolving the binary, completion and hover
Lines: 119-216
ValidateResult describes the JSON the CLI returns. A module variable caches the resolved binary path, with undefined meaning not yet tried, which is different from null meaning tried and not found. The wrapper resolveOrbBinary calls the pure function with the editor option, the workspace root, extra roots and a logger that writes warnings to the connection, then caches and logs the strategy.

runComplete runs orb complete as a child process with a timeout and buffer limit, writes the unsaved text to its standard input, and in the callback parses the output into items. On any error it logs and resolves with an empty list, so completion never rejects. The completion handler answers only for .lolo files.

loadSignatures uses the nullish assignment operator to start one shared Promise per server and reuse it. If parsing fails it resets the variable so a later request may retry. The hover handler loads the table and calls hoverFor, returning null if nothing applies.

## Validation
Lines: 217-312
runValidate resolves with a ValidateResult and never rejects. If there is no binary it resolves with a CLI_NOT_FOUND error telling the user how to install or set ORB_BIN. Otherwise it runs validate with the JSON flag, in the workspace or the file folder, with a thirty second timeout, and parses the output. A parse failure becomes a CLI_ERROR item.

sourceExtension picks the temp file suffix because the CLI picks the parser by suffix. validateDocument sends empty diagnostics for blank text, writes the text to a temp file named by process id and time, runs the validation, maps errors with the error severity and warnings with the warning severity through diagnosticFor, and publishes. A finally block deletes the temp file whatever happens.

## Events and start
Lines: 313-359
When a document changes, a timer per URI is reset so validation waits for typing to stop. After the delay, orb and lolo files are validated, and previewable files go to the preview server. When a document closes, its timer is cleared, diagnostics are emptied and the preview is told. The last lines connect the document manager to the connection, start listening and log the start. The VS Code and Zed extensions, defined elsewhere, launch this built file.
