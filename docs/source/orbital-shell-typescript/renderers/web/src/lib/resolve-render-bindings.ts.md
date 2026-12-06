## What this file is for
Lines: 1-27
This file resolves render binding markers at render time. A render lambda's body defers its entity-dependent and translation-dependent leaves as RenderBindingMarker values. SlotContentRenderer resolves them here, on the kernel's evaluator, against the owning trait's live entity snapshot on every React render. A scoping rule says a subtree with its own source trait is left raw, so that child's own renderer resolves it against its own trait.

The imports bring React, marker helpers, the kernel evaluator, the wire conversion and types from core, plus the row set resolver type, the pattern component lookup, the slot prop types and the RenderI18n type. The use client line marks client code.

## Evaluating one marker
Lines: 28-54
resolveMarkerExpression calls kernelEvaluator().resolveValues with an input built from wire-converted entity, an empty payload, the state, and optional config and locale messages. Conditional spreads of the form of a ternary with an empty object add keys only when present. The call returns a list of outcomes, and destructuring takes the first. An error outcome throws a KernelEvalError, otherwise the value is returned. This is the language's own evaluator, so the host does not interpret expressions itself. isPlainObject is a type predicate that excludes null, arrays, elements, dates and functions.

## Weak caches
Lines: 56-127
Several module-level WeakMaps and WeakSets keep work from repeating. A WeakMap holds its object keys weakly, so entries vanish with their keys. markerPresenceCache records whether a subtree holds any marker. markerResolutionCache records, per marker object, the entity, config, state and i18n inputs and the resolved value. containerResolutionCache does the same for a container, adding the scope trait and the row set resolver with its epoch. cachedContainer returns the stored copy only when every input is identical by reference. resolvedMarkerFree is a WeakSet of containers certified free of markers, which makes nested re-walks cheap. evaluatorResolvedData brands the data the evaluator produced, so a later scan can skip it.

```mermaid
flowchart LR
A[markerPresenceCache] --> E[walkValue]
B[markerResolutionCache] --> E
C[containerResolutionCache] --> E
D[resolvedMarkerFree] --> E
```

## Render node helpers and the presence scan
Lines: 129-173
isPatternNode checks a value is an object whose type string is a registered pattern, using getComponentForPattern. holdsRenderNode extends it to arrays. isEvaluatorResolvedData is an exported check of the data brand. brandResolved adds an object to the marker-free set. holdsUnresolvedRowSet checks whether a prop is a row set marker whose resolution is still loading. subtreeHasMarker returns false for branded values, reads the cache, scans children of arrays and objects, treats render binding and row set markers as hits, recurses, stores the answer and returns it.

## walkValue
Lines: 175-267
walkValue returns an object with the resolved value and a changed flag. A row set marker resolves through the resolver, throws its failure if any, and gives the rows; without a resolver it stays raw. A binding marker uses the marker cache or evaluates and brands the result. An array with no markers is branded and returned as is. Otherwise a cached copy is reused, or each item is walked, and an item that was a marker resolving to an array is spliced flat with spread. An object does the same, except that a subtree whose source trait differs from the scope is left raw and never branded. An object holding a loading row set gets isLoading set to true. Changed containers are stored in the container cache.

```mermaid
stateDiagram-v2
[*] --> Check
Check --> RowSet : row set marker
Check --> Binding : binding marker
Check --> Container : array or object
Check --> Leaf : anything else
Binding --> Resolved : evaluate or cache hit
Container --> Resolved : walk children
RowSet --> Resolved : resolver rows
Leaf --> Resolved : unchanged
```

## resolveRenderBindingMarkers
Lines: 269-312
This is the exported entry. It takes props, which may be a bare string, the scope trait, the entity, config, state, and optional i18n and row set resolver. A bare string and a value already branded marker-free pass through untouched, as does a cache hit. Otherwise it walks each prop with walkValue, sets isLoading when a row set is unresolved, brands the output and returns the original props reference when nothing changed. Returning the same reference keeps memoized consumers stable. SlotContentRenderer, in UISlotRenderer, is the caller, and is defined elsewhere.
