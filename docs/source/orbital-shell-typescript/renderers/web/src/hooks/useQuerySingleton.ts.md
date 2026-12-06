## What this file is for
Lines: 1-13
This file provides query state for search and filter components: a search string, a map of filters and a sort. The header calls it a stub for the design system that would connect to the orbital query singleton in a real application. The state lives in a module-level map keyed by query name, so every component that asks for the same name shares it.

It imports React hooks and the FieldValue type from core.

## Types
Lines: 15-59
QueryState has optional search, filters, sort field and sort direction. QuerySingletonEntity is a name and fields. QuerySingletonResult has state, a setState taking a Partial of the state and a reset. Partial makes every field optional. These first three types are declared here but not used in the rest of this file.

QuerySingletonState is what the hook returns: the search term and setter, the filters and a setFilter and clearFilters, the sort field and direction, and setSort. The direction is the union of asc and desc.

## The shared store
Lines: 61-81
queryStores is a Map from name to an object holding the search, filters, sort and a Set of listener functions. getOrCreateStore returns the entry, creating an empty one on first use. The non-null assertion operator, an exclamation mark after get, tells the compiler the value is present, which is true because the line before inserted it. The store is a plain mutable object, not React state.

## The hook
Lines: 83-153
useQuerySingleton takes an optional name. It first creates a forceUpdate setter with useState of an empty object; setting a new object always changes identity, so it forces a render. If the name is empty it returns null. That return happens before later hook calls, which breaks the rule that hooks run in the same order each render. It works only while the query argument never changes between present and absent for one component.

The store comes from useMemo. A second useMemo registers a listener that calls forceUpdate and returns a cleanup. Returning a cleanup from useMemo does nothing, since React ignores it, so the listener is never removed and stays in the set. useMemo is used here where useEffect would be correct.

The setters mutate the store and call notifyListeners, which runs every listener. setFilter replaces the filters object with a spread copy so the reference changes. clearFilters also clears search. setSort sets both sort fields. The hook returns the current store values and the setters.

```mermaid
sequenceDiagram
Component->>Store: setSearch
Store->>Store: set value
Store->>Listeners: notify
Listeners->>Component: forceUpdate
```

## Parsing a binding
Lines: 155-181
parseQueryBinding takes a string such as an at sign plus a query name and optional dotted field. It removes a leading at sign with startsWith and slice, splits on dots, and returns the first part as query and the remaining parts rejoined as field, or undefined when there is only one. The hook is also the default export. Components elsewhere use it for search boxes and filter bars.
