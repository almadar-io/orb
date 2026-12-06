## What this file is for
Lines: 1-23
This file defines AskedLoader, a SchemaLoader for a split guest's viewer. The header explains it asks for each lazy program when a route first needs it: the viewer opens a lazy page by asking its guest for that page's client program by file, through the program/lazy ask under rule EXEC-LOAD-2, and the answer arrives later through the answer method.

It imports types only, OrbitalSchema from core and the loader result types and the SchemaLoader interface from the sibling schema-loader file. LazyAnswer is an interface with a file, an optional program and an optional error. The class implements SchemaLoader, meaning the compiler checks it has every member that interface declares. Its constructor takes a private readonly ask function, a parameter property, that sends the request out. Two private Maps hold the loaded programs and the callbacks waiting for each file.

## Resolving and loading
Lines: 25-40
resolvePath joins the import path onto the folder of the importing file, the way the kernel joins a nested lazy child. It finds the last slash with optional chaining and the nullish coalescing operator and returns a LoadResult, a discriminated union on success.

load is async. It resolves the path, returns early on failure, and takes the program from the cache or awaits the private asked method. If the answer carries no program it returns a failure with the guest's error or a default message; otherwise it returns the schema with its source path and import path.

```mermaid
sequenceDiagram
Viewer->>AskedLoader: load file
AskedLoader->>Guest: ask file
Guest->>AskedLoader: answer program
AskedLoader->>Viewer: LoadedSchema
```

## Waiting and answering
Lines: 42-62
asked returns a Promise whose executor registers the resolve function in the waiting Map. If another load already waits for the same file it only adds itself, so each file is asked once. Otherwise it creates the list and calls ask. answer is the other half: it finds the waiters for the file, removes the entry, stores the program in the cache when there is one, and calls every waiter with the answer, returning false when nobody was waiting.

## Orbital selection and cache
Lines: 64-82
loadOrbital loads the schema and picks the named orbital with find, or the first one when no name is given, and returns a failure listing the available names otherwise. It returns the chosen orbital, all orbitals, and the paths. clearCache empties the loaded map and getCacheStats reports its size.

## How the crate uses it
Lines: 82-82
The package index re-exports it. The code that mounts a guest's viewer, defined elsewhere, builds it with an ask function and calls answer when the guest replies. The fetch loader and the lazy page helper share the same SchemaLoader interface.
