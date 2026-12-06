## What this file is for
Lines: 1-57
This file is the pure logic of the navigation stack, the client side trail that detail page breadcrumbs and the navigate-back effect read. It holds one stack per orbital, per browser tab, and is shared by the runtime path and the compiled app, which both mount NavStackProvider. The header comment states the rules: a revisit truncates the stack back to that entry, a new route pushes, a cold deep link seeds ancestors from the declared page paths, and a label is a staged crumb, else the declared label, else the page name.

It imports the NavStackEntry type from @almadar/core and the path matchers from the navigation provider. NavPageDecl is an interface for one declared page, with an optional label. NavStackState is a Record from orbital name to an array of entries. PendingCrumb pairs an href with a crumb. NavItemLabels is a readonly record, and NavItemDecl is a recursive interface with optional children.

## Labels
Lines: 44-95
pageEntryLabel uses the nullish coalescing chain label, navItem label, then name, never deriving text from names. navLabelsFromItems builds a record by visiting navigation items recursively with a local closure, matching each href to a page. resolveEntryLabels maps over entries and swaps a fallback label for a navItem label, and returns the original array when nothing changed so callers can compare by identity.

```mermaid
flowchart LR
A[NavItemDecl] --> B[navLabelsFromItems]
B --> C[resolveEntryLabels]
D[pageEntryLabel] --> C
```

## Matching and syncing
Lines: 97-171
normalizePath trims, adds a leading slash and removes a trailing one. matchNavPage delegates to matchPathAmong with a selector function and returns the page or null. seedAncestors splits a path into segments and, for each strict prefix, pushes the page whose pattern matches it, giving a root first trail on a cold load.

syncNavStack folds a route change into state without mutating it. It returns the unchanged state and a null orbital when no page matches, picks the label from a pending crumb or the page, copies the prior stack or seeds one, then either truncates to an existing entry by setting the array length or pushes a new one. The result uses object spread with a computed key to produce a new state.

## Reading the stack
Lines: 173-226
relabelCurrent replaces the label of the current entry with a loaded record's title, and returns the same state object when nothing changes. previousEntry returns the second to last entry or null, which is the navigate-back target. entriesFor returns the entries for the current orbital. The file ends by re-exporting matchPath so providers need one import site.

```mermaid
sequenceDiagram
participant R as Route change
participant S as syncNavStack
participant P as NavStackProvider
R->>S: state path pending
S-->>P: next state
```

NavStackContext, a provider defined elsewhere, drives these functions on every route change, and the core index re-exports the module.
