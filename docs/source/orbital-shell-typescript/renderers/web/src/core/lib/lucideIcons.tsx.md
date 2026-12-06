## What this file is for
Lines: 1-43
This file resolves an icon name to a lucide-react component while keeping the client bundle small. A handful of icons are bundled; every other icon is its own on-demand module that loads only when a program names it. The sibling iconFamily file calls resolveLucideByName from here.

The imports bring in React, a small set of named lucide icons, the LucideIcon and LucideProps types and the dynamicIconImports map, whose values are functions returning a promise of a module. kebabToPascal splits a name on dashes, keeps all digit parts, upper cases the first letter of the others and joins, so shopping-cart becomes ShoppingCart. ALIASES is a Record from friendly names such as close or trash to bundled components.

LOADERS gives dynamicIconImports a precise type, a readonly record of thunks returning a promise of an IconModule. lucideIconKey returns the module key for a name, accepting kebab or Pascal case. It builds a reverse Map from Pascal names to keys lazily on first use, storing it in a module level variable typed as possibly undefined, and uses the nullish coalescing operator to try both spellings.

```mermaid
flowchart LR
A[kebabToPascal] --> B[lucideIconKey]
C[LOADERS] --> B
B --> D[resolveLucideByName]
E[ALIASES] --> D
```

## Loading and lazy components
Lines: 45-85
Two Maps cache work: loaded holds finished components and pending holds in flight promises, so a given icon is requested once. load returns a resolved promise if the icon is ready, the help icon if no loader exists, or starts the loader and stores the promise.

makeLazyIcon returns a forwardRef component. It keeps the loaded icon in state, initialised from the cache with a function. A useEffect starts the load when the icon is missing and uses a live flag in its cleanup so a late result cannot update an unmounted component. Until the icon arrives it renders an empty svg of the requested size, so layout does not jump. The state setter is given a function, because a component is itself a function and React would otherwise call it as an updater.

## The public resolver
Lines: 87-102
resolveLucideByName checks aliases first, then the key lookup, falling back to the help circle for unknown names, and caches one lazy adapter per key in the adapters Map so the component identity is stable across renders. Stable identity matters because React remounts a component whose type changes.

```mermaid
sequenceDiagram
participant C as Caller
participant R as resolveLucideByName
participant L as load
C->>R: icon name
R-->>C: lazy component
C->>L: effect on mount
L-->>C: real icon
```

The iconFamily module uses this resolver, and the core index re-exports the file.
