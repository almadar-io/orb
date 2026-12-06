## What this file is for
Lines: 1-15
useMediaQuery reads a CSS media query from JavaScript and re-renders when its answer changes. The comment says it is the single owner for components whose layout math depends on a media feature, since such math cannot be written in CSS alone. It returns false on a server and wherever there is no matchMedia.

The file exports a constant, MOBILE_MEDIA_QUERY, with the string for the phone range, matching the off-canvas tier of the dashboard layout, which is defined elsewhere. It imports useCallback and useSyncExternalStore from React.

## The hook
Lines: 16-31
useMediaQuery takes a query string and returns a boolean. It is built on useSyncExternalStore, a React hook for reading data that lives outside React. It takes three functions: subscribe, a way to read the current snapshot, and a server snapshot.

subscribe is memoized with useCallback on the query, so a new query gives a new function and React resubscribes. It returns a no-op cleanup when matchMedia is missing. Otherwise it creates a MediaQueryList, adds a change listener that calls the callback React supplies, and returns a cleanup that removes it. The snapshot function evaluates the query each time and reads matches. The server snapshot always returns false, which keeps server and first client render the same.

```mermaid
sequenceDiagram
participant C as component
participant S as useSyncExternalStore
participant M as MediaQueryList
C->>S: query
S->>M: addEventListener change
M->>S: change
S->>C: new boolean
```

## Capability check
Lines: 33-37
hasMatchMedia is a helper declared below its use; function declarations are hoisted, so this is fine. It checks that window exists and that matchMedia is a function. The comment says jsdom and some embedded webviews lack media queries, so nothing matches there. usePrefersReducedMotion in the same folder builds on this hook, and so do components with layout logic elsewhere in the crate.
