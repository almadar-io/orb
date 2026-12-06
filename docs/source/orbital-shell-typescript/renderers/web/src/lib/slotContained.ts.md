## What this file is for
Lines: 1-3
This file is a single React context. The first line is a use client directive, which marks the module as client code in a React server components setup. It then imports createContext from React.

## The documentation comment
Lines: 4-11
The comment explains the meaning. When the value is true, portal-slot content and self-portaling overlay organisms render inline with absolute positioning inside the UISlotRenderer's bounds, instead of portaling to the global ui-slot-portal-root with fixed positioning. UISlotRenderer sets it in its contained mode, which is hudMode inline, and the playground and builder previews use it. The file lives in lib with no component imports so any component can read the context without an import cycle.

## SlotContainedContext
Lines: 12-12
SlotContainedContext is created with createContext of boolean and a default of false. A React context lets a provider far up the tree supply a value that any descendant reads with useContext without passing props through each level. The default applies when no provider is above a component.

```mermaid
flowchart LR
A[UISlotRenderer] -->|provides true| B[SlotContainedContext]
B --> C[overlay components]
```

## How the crate uses it
Lines: 12-13
The renderer's portal components read this context to choose between the shared portal root in portalRoot.ts and an inline absolute layout. Those components are defined elsewhere.

```mermaid
flowchart LR
A[SlotContainedContext] -->|true| B[inline layout]
A -->|false| C[portal root]
```
