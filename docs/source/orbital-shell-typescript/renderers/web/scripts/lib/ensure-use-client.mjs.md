## What this file is for
Lines: 1-10
This small build helper makes sure the built entry files of the web renderer start with the use client directive that React server component frameworks look for. It is a plain ES module that imports readFileSync and writeFileSync from node fs and join from node path.

USE_CLIENT is an exported constant holding the directive text with its quotes and semicolon. startsWithUseClient takes a source string and tests whether it begins with the directive followed by a newline, using the string method startsWith.

```mermaid
flowchart LR
A[Built entry] --> B[startsWithUseClient]
B -->|no| C[Prepend directive]
B -->|yes| D[Leave alone]
```

## ensureUseClient
Lines: 11-18
ensureUseClient takes a folder, a list of entry names and a file extension. The comment gives the reason: the bundler's tree-shaking drops the banner that esbuild adds, so the built files get the directive back as their first statement. For each entry it builds the path with join, reads the file as text, and if the source does not already start with the directive writes the file back with the directive and a newline in front. The check makes the function safe to run twice, because a second run finds the directive and writes nothing.

## How the crate uses it
Lines: 18-18
A build step of the web renderer package calls ensureUseClient after the bundler finishes, passing the output folder and entry names. The caller is defined elsewhere.
