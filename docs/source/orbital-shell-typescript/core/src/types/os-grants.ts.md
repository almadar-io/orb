## What this file is for
Lines: 1-32
This file holds the TypeScript side of OS grants, the closed-by-default permissions a program gets for its os/ operations. The header says the types are generated from the Rust OsGrants struct in orbital-core and arrive through generated/kernel-wire.ts. Only the union logic is written by hand here.

The file imports the generated types with import type and re-exports a long list of them (FsGrant, NetGrant, DevGrant, KvMode, OsGrants, AnchoredGrants and others) with export type. That keeps the Rust kernel as the single source of truth while letting the rest of the package import everything from the types folder.

## Merging grants
Lines: 33-90
unionOsGrants takes two optional OsGrants and returns one. It defines three local helper closures. list is a generic function that concatenates two optional arrays and removes duplicates through a Set, which keeps first-seen order. keyed merges grants that share a key: it walks both arrays, stores the first grant in a Map under key(grant), and when the same key appears again it calls make to rebuild the grant with the two lists of modes or kinds unioned. distinct deduplicates whole objects by their JSON text.

Generics and closures carry the idea here. The helpers take type parameters, so one definition serves fs, net, dev, mem, kernel and gpu grants, and each closure takes small functions for the key and the merge step. The body then calls keyed for each grant family and sets a field on the output only when the merged list is non-empty, so an empty result has no keys. The kv field is a record of store names to modes merged per store. Anchored grants use distinct, and exec, env, stdio, sys, desktop, ffi and credentials are merged with list or distinct.

```mermaid
flowchart LR
A[Grants a] --> C[unionOsGrants]
B[Grants b] --> C
C --> D[list]
C --> E[keyed]
C --> F[distinct]
```

## Boundary schemas
Lines: 91-97
OsGrantsSchema is z.custom with a check that the value is a non-null, non-array object. The comment says the Rust serde parse owns the real shape, so this schema is only a boundary guard. DeploymentSchema is a record from target name to a list of orbital names, and Deployment is derived with z.infer.

The barrel file index.ts re-exports these. orbital.ts imports OsGrantsSchema for the osGrants field of an orbital, and the schema-level code uses unionOsGrants to combine program grants with orbital grants.

```mermaid
flowchart LR
A[kernel-wire types] --> B[os-grants.ts]
B --> C[OsGrantsSchema]
B --> D[DeploymentSchema]
```
