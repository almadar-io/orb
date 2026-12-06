## What this file is for
Lines: 1-51
This file provides schema driven navigation for the orbital runtime without react-router. Navigation matches a path to a page in the schema, extracts route parameters, switches the active page and triggers the page's INIT with a merged payload. It works standalone or embedded in another app, and both the builder runtime and compiled shells use it.

The imports bring in React hooks, schema types from @almadar/core, and the path functions matchPath, comparePathSpecificity, matchPathAmong, defaultPage, notFoundPage and isRoutePage, which are defined in core. Three of them are re-exported here for other files such as navStack. A logger is created for the navigation namespace. extractRouteParams and pathMatches are small wrappers over matchPath, where a null result means no match and the or operator supplies an empty object.

```mermaid
flowchart LR
A[matchPath] --> B[extractRouteParams]
A --> C[pathMatches]
D[matchPathAmong] --> E[findPageByPath]
```

## Finding pages
Lines: 53-164
isInlineOrbital and isInlinePage are type guard functions whose return types are predicates; they separate inline definitions from references by checking for a string name. findPageByPath collects candidate pages from every inline orbital that are route pages, then lets matchPathAmong rank them by specificity with a selector closure. It returns the page, parameters and orbital name, or null. findPageByName scans for an exact name. getDefaultPage delegates to core, and getAllPages flattens every route page.

## Types and the provider
Lines: 166-264
NavigationState holds the active page, current path, INIT payload and a navigation counter. NavigationContextValue adds navigateTo, navigateToPage, the schema and a ready flag. The context defaults to null. NavigationProviderProps lists the schema, an initial page, an updateUrl flag and an onNavigate callback.

NavigationProvider computes the initial state with useMemo: the named page if found, else the default page. It keeps the state in useState.

## Navigating
Lines: 261-371
navigateTo finds a page by path, falling back to the schema's not found page through the nullish coalescing operator, and logs an error if none exists. It merges route params with the explicit payload using spread, so the explicit values win, and logs a lazy debug message by passing a function, which avoids building the string when debug is off. It then updates state with an updater that increments navigationId, which is the signal that triggers INIT, pushes a browser history entry inside a try and catch, and calls onNavigate. navigateToPage does the same by page name, with a lowercase name path as fallback. The context value is memoised.

## Hooks
Lines: 373-431
useNavigation returns the context or null. useNavigateTo returns navigateTo or a no op that logs a warning. useNavigationState, useInitPayload, useActivePage and useNavigationId read single fields with safe defaults. The component is the default export.

```mermaid
sequenceDiagram
participant C as Caller
participant N as navigateTo
participant S as Schema
C->>N: path payload
N->>S: findPageByPath
S-->>N: page params
N-->>C: state update
```

The navStack library and the nav stack provider import from this file, and the core index re-exports it.
