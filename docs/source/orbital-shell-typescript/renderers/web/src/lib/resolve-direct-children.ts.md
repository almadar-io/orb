## What this file is for
Lines: 1-15
This file finds the direct children of a container in the pattern tree, for the live preview's editing overlay. The header explains the first function: it filters a set of descendants that carry a data-pattern-path attribute down to the paths shaped as the container path plus children and a number, sorted by that number. It was pulled out of OrbPreviewNode as a pure function. The container is a display-contents wrapper, so a CSS child selector matches nothing, and an insertion index computed from that would always be zero. Matching by path avoids depending on how many layout layers sit in between.

## resolveDirectChildren
Lines: 16-32
resolveDirectChildren is generic over T, the type of the reference carried with each candidate, so it works for elements or any other handle. It builds the prefix and reduces the candidates into an accumulator typed with an explicit generic argument. A candidate is skipped unless its path starts with the prefix, its remainder is non-empty and the remainder has no dot. The remainder becomes a number, and finite numbers are pushed with their index. The result is sorted by index and mapped back to the references. The reduce callback uses destructuring in its parameter to pull path and ref.

```mermaid
flowchart LR
A[candidates] --> B[filter by prefix]
B --> C[sort by index]
C --> D[refs in order]
```

## directPatternChildren
Lines: 34-45
directPatternChildren works on the DOM instead of paths. It queries every element with data-pattern-path under the container, turns the NodeList into an array and keeps those that are HTMLElements whose nearest ancestor with the attribute is the container itself. The filter callback is a type predicate, so the result is typed as HTMLElement values. The comment says this form includes the frames of behaviors embedded in the container's children, since paths restart at each embedded behavior's own root.

## How the crate uses it
Lines: 44-45
OrbPreviewNode, named in the header, calls resolveDirectChildren to compute insertion positions, and other editing code can use directPatternChildren. Those callers, and computeInsertionIndex, are defined elsewhere.

```mermaid
flowchart LR
A[resolveDirectChildren] --> C[insertion index]
B[directPatternChildren] --> C
```
