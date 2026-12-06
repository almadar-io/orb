## What this file is for
Lines: 1-19
This tiny file defines a React context that lets draw atoms used as JSX children register their descriptors with a draw host such as the 2D canvas. When a canvas authors its drawables as children, such as a DrawShape element, instead of a drawables data prop, each child registers itself during render.

The header explains why registering during render is safe: the host clears its collection at the top of each render pass, children push synchronously in the same pass, and the host reads the result in useEffect, which runs after React commits the whole subtree.

DrawableRegistrar is a function type from a DrawableNode to void. DrawableRegistryContext is created with createContext of the registrar or null, with a default of null, meaning no host above. A child that finds null knows it is not inside a draw host and can skip registering.

```mermaid
flowchart LR
A[Canvas host] -->|provides| B[DrawableRegistryContext]
C[Draw atom] -->|reads and calls| B
```

## How the crate uses it
Lines: 19-19
The draw atoms in the game components folder read this context, and the canvas host provides it. Both are defined elsewhere. The DrawableNode type comes from the paint dispatch file.
