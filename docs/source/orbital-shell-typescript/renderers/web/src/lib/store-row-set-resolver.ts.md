## What this file is for
Lines: 1-9
This file builds the one RowSetResolver of a circuit. Its header says a reference is answered where its entity's rows live, always by a kernel that applies the viewer's read permission itself. A browser-stored entity resolves on a kernel opened over the browser store, and any other entity on the server that holds it, through the transport's resolveRows. With neither source, markers stay raw. It imports the core types RowQueryPage and RowSetRef, and createRowSetResolver with the RowSetResolver type from row-set-resolver.ts.

## CircuitRowSetSources
Lines: 11-19
CircuitRowSetSources is an interface with two optional members. The browser member has a resolve function from a RowSetRef to a promise of a RowQueryPage, and entityTypes, a ReadonlySet of the entity types the browser store holds. The remote member is a single function with the same signature, the server transport's resolve route. Optional members let a circuit supply either source, both or neither.

## createCircuitRowSetResolver
Lines: 21-30
The function destructures the two sources in its parameter list. When both are undefined it returns undefined, which is why the return type is RowSetResolver or undefined. Otherwise it creates a resolver whose resolve function checks the sources in order. A browser entity type resolves in the browser, anything else goes to the remote function, and if there is no remote it returns a rejected promise with an Error naming the entity type. Promise.reject turns a failure into a value the resolver's error handler can handle.

```mermaid
flowchart LR
A[RowSetRef] --> B{browser holds type}
B -->|yes| C[browser resolve]
B -->|no| D{remote present}
D -->|yes| E[remote resolve]
D -->|no| F[rejected promise]
```

## How the crate uses it
Lines: 29-30
The circuit provider elsewhere in the renderer calls this function with its sources and passes the resolver down so render-time resolution in resolve-render-bindings.ts can ask it for rows. The rows-changed.ts module calls the resolver's rowsChanged. Where the browser and remote functions come from is defined elsewhere.

```mermaid
sequenceDiagram
participant Provider
participant Factory as createCircuitRowSetResolver
participant Base as createRowSetResolver
Provider->>Factory: browser and remote
Factory->>Base: resolve function
Base-->>Provider: RowSetResolver
```
