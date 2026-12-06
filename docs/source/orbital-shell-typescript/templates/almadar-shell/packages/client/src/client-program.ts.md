## What this file is for
Lines: 1-31

This module loads the program the browser runs. The header says it is fetched at boot from the path that client.json names, a content-named static asset, and holds the resolved program without what no client code path reads. It imports the OrbitalSchema type from the core package and readDefsJson from shell-runtime.

A module-level variable named loaded holds a Promise of OrbitalSchema or undefined. It is a cache: once a load has started, later callers share the same promise.

fetchProgram is an async function that fetches the path under the Vite base URL, throws an Error carrying the path and status when the response is not ok, and otherwise reads the text and passes it to readDefsJson, a generic function called with OrbitalSchema as its type argument. The comment says the compile wrote it from the resolved program with each repeated part once, and that the kernel validates the program it opens, so the client does not.

## Caching and the server address
Lines: 20-31

loadProgram uses the logical nullish assignment operator, which assigns only when the left side is null or undefined. So the first call starts the fetch and later calls return the same promise. The catch handler resets the cache to undefined and rethrows, so a failed load can be retried instead of being remembered forever. The error parameter is typed as Error.

serverBase returns the server address by a chain of nullish coalescing: the VITE_API_URL variable when the build sets it, else the serverOrigin in the program's metadata, else an empty string, meaning the page's own origin. Optional chaining reads the metadata safely.

```mermaid
flowchart LR
A[loadProgram] --> B[fetchProgram]
B --> C[readDefsJson]
C --> D[OrbitalSchema]
D --> E[serverBase]
```

## How the template uses it
Lines: 31-31

App.tsx and PersonaSwitcher.tsx call loadProgram and serverBase. Where the manifest path comes from is defined in main.tsx.
