## What this file is for
Lines: 1-12
This file declares the SchemaLoader interface, the contract for loading OrbitalSchema files from different sources, together with the types around it. It has no runtime code. The header names two implementations, a Node file system loader and a unified loader that routes by source; the loaders in this folder, the asked loader and the fetch loader, implement the same interface. It imports OrbitalSchema, Orbital and DeclaredTraitConfig from core with import type.

## Result types
Lines: 14-66
LoadedSchema holds the schema, its resolved source path and the original import path. LoadedOrbital holds one orbital, the optional list of every orbital in the schema, an optional schemaConfig and the two paths. The comments explain why the whole list matters: an alias path carries no orbital segment, so a multi-orbital behavior's traits and pages must all stay reachable. The schemaConfig comment says traits must resolve against the loaded schema's config, not the consumer's.

LoadResult is a generic discriminated union: success true with data of type T, or success false with an error string. Callers check success to narrow the type. It is how this module handles errors without exceptions.

```mermaid
classDiagram
LoadResult --> LoadedSchema : data
LoadedSchema --> LoadedOrbital : loadOrbital
```

## Options and the interface
Lines: 68-150
BaseLoaderOptions gives a base path, an optional standard library path and optional scoped package roots as a Record. SchemaLoader is the interface every loader implements. load takes an import path, an optional importer path and an optional import chain and returns a promise of a LoadResult of LoadedSchema. loadOrbital does the same for one orbital by name. resolvePath turns an import path into an absolute path or URL synchronously. clearCache and getCacheStats manage the cache. Optional parameters, marked with a question mark, let a loader ignore the chain.

## The import chain and the end of the file
Lines: 152-177
ImportChainLike is an interface for circular import detection. push adds an absolute path and returns an error message when it would make a cycle, or null; pop removes the last; clone makes a copy for nested loading. Describing it as an interface lets different implementations work together. The file ends with a banner comment for utility types and none follow.

The asked loader, the fetch loader and the lazy page helper in this folder import these types.
