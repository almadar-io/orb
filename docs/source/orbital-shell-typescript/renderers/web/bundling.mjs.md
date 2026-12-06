## What this file is for
Lines: 1-6
This is a build-time helper for apps that bundle the web renderer's UI package. The header explains the problem: the UI loads heavy families such as the mermaid renderer and the leaflet map lazily through dynamic import. An app's catch-all manualChunks function in Rollup or Vite would otherwise pull them into its eagerly loaded vendor chunk. The helper wraps the app's function so a module goes into a named chunk only when an entry reaches it through static imports.

It is a plain ES module, with the mjs extension, and has no imports.

## keepDynamicImportsLazy
Lines: 7-19
keepDynamicImportsLazy takes an assign function, which maps a module id to a chunk name, and returns a new function with the signature Rollup expects, taking an id and a meta object. This is a higher-order function: a function that takes and returns functions. The returned closure keeps a WeakMap named memo, keyed by the getModuleInfo function of the meta object, so each build has its own cache and the cache can be garbage collected.

For each module it first asks assign for a name. If there is none, it returns that falsy result. Otherwise it fetches or creates the Map of known answers and returns the chunk name only if the module is statically reachable, else undefined, which tells the bundler to leave the module for its default placement.

```mermaid
flowchart LR
A[Module id] --> B[assign]
B --> C[memo map]
C --> D[staticallyReachable]
D --> E[Name or undefined]
```

## Reachability walk
Lines: 20-28
staticallyReachable walks up the importer graph. It returns a cached answer if one exists, and sets the entry to false before recursing, which the comment says marks work in progress so a cycle cannot reach an entry on its own. It then reads the module info and decides it is reachable when the info is null, when the module is an entry, or when some importer is itself reachable, using the array method some, which stops at the first true. The result is stored and returned. Rollup's importers list holds only static importers, so a module only reached through dynamic import has none and is not reachable.

## How the crate uses it
Lines: 28-28
The web renderer package ships this file for consuming apps to import in their bundler config. Nothing else in this file's folder calls it.
