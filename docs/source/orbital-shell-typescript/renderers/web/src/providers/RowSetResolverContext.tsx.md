## What this file is for
Lines: 1-14

This file supplies one RowSetResolver to the slot renderer through a React context. The header says the slot renderer resolves RowSetMarker leaves at paint time. The provider's inputs are the host store and the kernel adapter's rows-changed signal, called through resolver.rowsChanged with an entity type. With no provider, markers stay raw. The resolver type itself comes from lib/row-set-resolver.

The context is created with a default of undefined, typed as RowSetResolver or undefined, so absence is a normal, checkable state.

## The provider and the two hooks
Lines: 15-32

RowSetResolverProvider takes a resolver and optional children and renders the context's Provider. Its props are typed inline in the parameter list.

useRowSetResolverHandle returns the resolver alone with no subscription. The comment says it is for writers that send the repaint signal, not for painters, because reading the handle never causes a re-render.

useRowSetResolver returns an object with the resolver and an epoch number. It uses useSyncExternalStore, React's hook for reading an external mutable source safely. It takes a subscribe function and a snapshot function. Subscribe calls resolver.subscribe with the listener, or returns a no-op cleanup when there is no resolver. The snapshot returns resolver?.epoch() ?? 0, using optional chaining and the nullish operator. Whenever any resolution changes the epoch changes and the caller re-renders.

```mermaid
sequenceDiagram
participant Painter
participant useRowSetResolver
participant RowSetResolver
Painter->>useRowSetResolver: call
useRowSetResolver->>RowSetResolver: subscribe
RowSetResolver->>Painter: epoch changed, re-render
```

## How the crate uses it
Lines: 32-32

The slot renderer calls useRowSetResolver to paint resolved rows. The code that signals changes calls useRowSetResolverHandle. The resolver class is defined in another file.
