## What this file is for
Lines: 1-3

This file builds a row store that lives inside the kernel, for hosts that have no browser database. It imports the KernelMemoryStoreExports type from the core package, NativeMemoryPersistenceAdapter from the shell-runtime persistence module, and the KernelModule type from the shell-runtime wire module. The adapter class and the memory store itself are defined elsewhere.

## The type guard
Lines: 5-7

hasMemoryStore is a type guard, a function whose return type is a predicate of the form kernel is KernelModule and KernelMemoryStoreExports. It checks with the in operator whether the module has a MemoryStore key. A type guard tells the compiler that inside a true branch the value has the narrower intersection type, which adds the MemoryStore export to the module type.

## The exported constructor
Lines: 9-13

nativeMemoryPersistence is the exported function. It throws an Error when the guard fails, with a message saying to install a kernel build that carries a MemoryStore. Otherwise it constructs the adapter by passing a new kernel.MemoryStore to NativeMemoryPersistenceAdapter.

```mermaid
flowchart LR
A[KernelModule] --> B[hasMemoryStore]
B -->|yes| C[new MemoryStore]
C --> D[NativeMemoryPersistenceAdapter]
B -->|no| E[throw Error]
```

The browser store transport and persistedMemory call nativeMemoryPersistence to get a kernel-held store for rows that need no database, or as the memory half of a persisted store. The runtime index re-exports it.
