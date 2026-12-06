## What this file is for
Lines: 1-30
This module finds the orb binary that the language server runs. It has no dependency on the LSP connection, so it can be unit tested directly. The server supplies the editor configuration and a logger, and keeps the cache of results.

It imports node fs and os, and BehaviorPackageError and a resolver function from the core package, renamed on import to resolveHostOrbBinary. Three exported interfaces describe the contract. OrbBinaryLogger has one warn method. ResolveOrbBinaryOptions lists the editor setting orbBin, a workspace root, extra search roots, a logger and an injectable homedir function, which lets tests control the home path. ResolvedOrbBinary carries the found path and the name of the strategy that found it.

## Checking a path
Lines: 31-38
isExecutableFile calls accessSync with the execute flag and then statSync to confirm it is a regular file. Both calls throw on failure, so a try and catch with no binding turns any error into false. Throwing system calls wrapped in a boolean function is a common pattern in Node.

## resolveOrbBinary
Lines: 39-68
The exported function takes an options object that defaults to empty and returns a ResolvedOrbBinary or null. The documented order is the ORB_BIN environment variable, then the editor orbBin, then the @almadar/orb installed under the workspace root, then each extra root.

When the environment variable is not set and an editor path is given, the function returns it if executable, and otherwise logs a warning naming the bad path and returns null. A configured path that does not exist is refused, never skipped. Otherwise it lists the roots, using a type predicate in the filter callback so the array type narrows to strings, and falls back to the home directory when none is given.

For each root it calls the core resolver inside try. If the error is a BehaviorPackageError it saves the message and continues to the next root, and any other error is rethrown. After the loop it logs the last refusal and returns null.

```mermaid
flowchart LR
A[ORB_BIN env] --> B[Editor orbBin]
B --> C[Workspace root]
C --> D[Extra roots]
D --> E[null with warning]
```

The server source, defined elsewhere, calls this function when it validates a document and caches the result.
