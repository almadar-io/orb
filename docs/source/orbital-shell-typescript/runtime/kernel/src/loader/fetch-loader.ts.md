## What this file is for
Lines: 1-17
This file defines FetchSchemaLoader, a SchemaLoader over HTTP. A browser client uses it to fetch the .orb of a lazy page, declared with uses lazy, from beside the program it booted, at the page's orbRef resolved against the importer's URL. The header cites rule EXEC-LOAD-2. It imports types from core and the schema-loader file, and the readDefsJson function from the blobs file.

The class holds a private readonly Map from URL to a Promise of a load result. Caching the promise, not the result, means two callers that ask while a fetch is running share it. The constructor takes a base URL as a parameter property.

## Resolving and loading
Lines: 19-38
resolvePath uses the standard URL class: it resolves the import path against the importer, which is itself resolved against the base, and returns the href. A try and catch turns an invalid URL into a failure result. load resolves the path, then checks the cache. Otherwise it starts fetchSchema, attaches a then handler that deletes the cache entry when the fetch failed or rejected, so the next open asks again, and stores the promise.

```mermaid
flowchart LR
A[resolvePath] --> B[load]
B --> C[cache]
B --> D[fetchSchema]
```

## Orbitals and cache
Lines: 40-58
loadOrbital, clearCache and getCacheStats match the asked loader: the first picks the named orbital or the first one, returning a failure that lists the names found when the orbital is missing, and the others clear and size the cache.

## Fetching the schema
Lines: 60-75
fetchSchema is an async function outside the class. It calls fetch inside a try, returns a failure on a network error or a non-ok status, and reads the text through readDefsJson with a type argument OrbitalSchema, which expands shared definitions written by the compiler. The comment says the compile wrote the file from the resolved program and the kernel validates the program it opens, so no check happens here. A parse error becomes a failure that says the URL is not a program.

## How the crate uses it
Lines: 75-75
The package index re-exports it. A browser client passes an instance to code that opens lazy pages, such as the lazy-page helper in this folder. It is defined elsewhere who constructs it.
