## What this file is for
Lines: 1-34
This file resolves which icon library renders an icon, driven by the theme. It reads the active icon family from a CSS custom property named icon-family on the document element and maps a canonical kebab case icon name to a component. A MutationObserver re-renders icons when the theme changes, so a theme switch needs no page reload. Only lucide is active; the other families are disabled to keep them out of client bundles.

The file starts with a use client directive, then imports React hooks including useSyncExternalStore, the IconFamily type from @almadar/core, resolveLucideByName from the sibling lucideIcons file, and the LucideIcon type. IconFamily is re-exported under a local alias. RenderedIconProps is an interface of the props every family adapter accepts. DEFAULT_FAMILY and VALID_FAMILIES hold lucide, the latter as a ReadonlyArray.

## Reading the theme
Lines: 35-79
themeIconFamily reads the computed style of the root element, trims it and strips quotes with a regular expression, and returns an empty string on the server. getCurrentIconFamily checks the value against VALID_FAMILIES with a type assertion and falls back to the default. familyStrokeApplies and themeStrokeApplies decide whether the theme's stroke width applies, which is true only for the family that is rendering.

scopedIconFamily handles a theme scoped to a subtree: it uses closest on the data-theme attribute and returns null for the root. A WeakMap, which holds keys weakly so removed elements can be collected, caches the answer per scope and theme version.

```mermaid
flowchart LR
A[themeIconFamily] --> B[getCurrentIconFamily]
A --> C[familyStrokeApplies]
D[scopedIconFamily] --> C
E[scopedFamilies] --> D
```

## A shared observer and external store
Lines: 81-172
Module level variables hold the cached family, cached stroke flag, a theme version counter and a Set of listeners. ensureObserver lazily creates two observers. One watches the root element for data-theme and style attribute changes, recomputes the family, bumps the version and notifies listeners only when something changed. The other watches the whole subtree for data-theme changes on scoped elements.

subscribeIconFamily has the shape useSyncExternalStore wants: it takes a notify callback and returns an unsubscribe function. The snapshot functions return cached values, with server snapshots that give defaults. useSyncExternalStore is React's hook for reading from an outside mutable store without tearing. useThemeIconStrokeApplies combines two stores with a layout effect that reads the scoped family for a ref. useIconFamily is the plain version.

```mermaid
sequenceDiagram
participant T as Theme change
participant O as MutationObserver
participant L as listeners
participant H as useIconFamily
T->>O: attribute mutation
O->>L: notify
L->>H: new snapshot
```

## Adapters and the resolved icon
Lines: 174-234
RenderedIcon is a ForwardRefExoticComponent type. makeLucideAdapter resolves the lucide component by name and wraps it in React.forwardRef so a ref reaches the SVG, passing class, stroke width, style and size, and sets a displayName for debugging. resolveIconForFamily ignores its family argument, with an underscore prefix, and always returns the lucide adapter. useResolvedIcon keeps the component in state, initialised lazily with a function, and refreshes it in an effect when the name or family changes.

Icon atoms elsewhere in the renderer use these hooks, and the core index re-exports the file.
