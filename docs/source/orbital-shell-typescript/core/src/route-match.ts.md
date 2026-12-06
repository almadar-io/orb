## What this file is for
Lines: 1-19
This module is the one resolver from a concrete path to a declared page pattern such as /appointments/:id. The UI router, the verifiers and the expectation walker all share it. It imports isPageReference, isRoutePage and the OrbitalSchema and Page types from the types index. The inline type modifier on the last two imports marks them as type-only.

## Matching a path
Lines: 20-62
matchPath takes a pattern and a path and returns a record of params, or null for no match. A small inner arrow function normalizes each side: trim, add a leading slash and drop a trailing one. Both are split on slashes and filtered with Boolean to drop empty segments, and the segment counts must be equal.

The loop then walks the segments. A segment starting with a colon stores the decoded path part under that name, using decodeURIComponent. A static segment that differs returns null. The return type is a nullable record, so a caller must handle the miss before using the params.

## Specificity and choosing among candidates
Lines: 64-111
comparePathSpecificity returns a number like a sort comparator. At the first shared segment where one side is a param and the other static, the static one wins. Ties return zero so declaration order decides.

matchPathAmong is generic over a candidate type T. It takes a readonly array, a path and a function pathOf that extracts a pattern string from a candidate. It tracks the best match so far and only compares patterns that actually match. The comment explains why: across unrelated patterns the comparator is not transitive, so a full sort could place a param route before its static sibling. The input array is never reordered. Generics let one resolver serve pages, routes and any other route-bearing value.

```mermaid
flowchart LR
A[matchPathAmong] --> B[matchPath]
A --> C[comparePathSpecificity]
```

## Default and not-found pages
Lines: 113-147
defaultPage scans every orbital's pages, skipping page references and non-route pages, and returns the first marked isInitial, else the first route page. The nullish assignment keeps the first candidate. notFoundPage returns the page marked isNotFound, or null, and the comment says the resolver admits at most one per program. pathMatchesPattern is a boolean wrapper over matchPath.

```mermaid
flowchart LR
A[defaultPage] --> D[Page and orbital name]
B[notFoundPage] --> D
C[pathMatchesPattern] --> E[matchPath]
```

## How the crate uses it
Lines: 147-147
The comments say the runtime's navigation default, runtime-verify's boot probe, the catalog and the behavior-value frame read defaultPage. The type guards and schema types are defined in the types modules.
