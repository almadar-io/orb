## What this file is for
Lines: 1-93
This file is the React provider for the orbital scoped navigation stack. The pure rules live in lib/navStack; this file adds state, session storage persistence and a context. Both execution paths mount it: the runtime preview supplies the current path and a navigate function, and the compiled app mounts NavStackRouterBridge, which reads react-router.

The imports take React hooks, useLocation and useNavigate from react-router-dom, the NavStackEntry type and the helper functions and types from the navStack library. NavStackApi is an interface describing what consumers get: the entries, a canGoBack flag, beginNavigate, back, goTo, setCurrentLabel and registerNavItems. INERT_API is a constant implementing it with empty data and no op functions, used as the context default so components render safely outside a provider. isInertNavStack compares by identity against that constant, which followHref uses. useNavStack is a thin useContext wrapper. NavStackProviderProps lists pages, the current path, a navigate function and an optional storage key.

```mermaid
flowchart LR
A[INERT_API] --> B[NavStackContext]
C[NavStackProvider] --> B
D[NavStackRouterBridge] --> C
B --> E[useNavStack]
```

## Storage helpers
Lines: 95-126
loadStored reads and parses a JSON string from sessionStorage, checks it is a plain object, and returns an empty state on any failure; the try and catch also covers a missing window. persistStored writes it and ignores storage errors, such as private mode or quota, because the in memory state still works. sameNavItems compares two item trees recursively, so registering equal items does not trigger a state update.

## The provider
Lines: 128-205
NavStackProvider is declared as a React.FC. State holds the stack state, initialised lazily from storage, and the registered nav items. A ref holds a pending crumb, and a second ref mirrors the latest state so callbacks read current data without being re-created.

An effect runs when the path or pages change: it takes the pending crumb, clears it, and calls syncNavStack inside a state updater, persisting only if the state object changed. beginNavigate stages a crumb. back reads previousEntry and navigates to it. goTo calls navigate. setCurrentLabel relabels the current entry. registerNavItems keeps the previous array when equal. useMemo derives the label map, the entries with resolved labels and the API object, so the context value changes only when needed. Each handler is wrapped in useCallback with listed dependencies.

## The router bridge
Lines: 207-245
NavStackRouterBridge reads location and a navigate function from react-router, wraps navigate in a callback, and renders NavStackProvider with a default storage key. It must render inside a router. The file ends by re-exporting the NavPageDecl type, and the core index re-exports this module for consumers such as followHref and the detail panel.

```mermaid
sequenceDiagram
participant R as Router
participant B as NavStackRouterBridge
participant P as NavStackProvider
R->>B: location
B->>P: currentPath navigate
P-->>B: context value
```
