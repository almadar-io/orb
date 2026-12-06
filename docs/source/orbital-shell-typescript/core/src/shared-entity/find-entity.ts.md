## What this file is for
Lines: 1-12
This file has one function, findEntityAmongOrbitals, in the shared-entity folder of the TypeScript shell's core package. It finds the entity with a given name among the resolved entities of a set of orbitals. The only import is the Entity type, with import type.

```mermaid
flowchart LR
A[entities] --> B[findEntityAmongOrbitals]
C[name] --> B
B --> D[Entity or undefined]
```

## The function
Lines: 3-12
The first parameter is typed Iterable of Entity or undefined, so any array, set or generator works, and entries may be missing. A for-of loop walks it. The optional chaining operator in entity?.name reads the name only when the entity exists, so a missing entry is skipped without a check. The first match is returned and the function returns undefined when none matches. The return type, Entity or undefined, forces callers to handle the miss.

## How the crate uses it
Lines: 12-12
Other code in the shared-entity folder and the callers that resolve a shared entity across orbitals can use it. Those callers are defined elsewhere.
