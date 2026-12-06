## What this file is for
Lines: 1-29
This file does structural sharing for the slot flush sink. Its header explains the problem: each render-ui flush rebuilds the descriptor tree, including tick-rate flushes, but deferEntityBindings defers the entity-dependent leaves as RenderBindingMarkers, so consecutive flushes are deep-identical. Reconciling the new tree against the existing slot entry lets unchanged subtrees keep their object identity. Weak-map caches then hit, memoized renderers skip, and an all-equal flush skips the state write entirely.

The use client line marks it as client code. It imports React, the marker helpers and the SExpr type from core, and the slot prop types from the UISlotContext provider. ReconcileResult is a generic interface with a type parameter T: a readonly value, the tree to store, and a readonly equal flag.

## expressionEqual
Lines: 31-61
expressionEqual compares marker expressions. It first uses Object.is for identity, which holds because the same parsed AST node is reused across flushes. Two arrays are equal when they have the same length and equal items. Two plain objects, not null, not arrays and not dates, are equal when they have the same key count and, for every key of a, b owns the key and the values are equal. hasOwnProperty is called through Object.prototype to avoid a shadowed method. The recursion is a structural fallback for schemas that were parsed again.

## Plain object guard and element refs
Lines: 63-79
PlainSlotObject is an object type with a string index signature and an optional undefined ROW_SET_MARKER key, which keeps a row-set marker out of the plain shape. isPlainSlotObject is a type predicate that excludes null, arrays, React elements, dates and render binding markers. elementRef reads a ref from an element's props, as React 19 does, and falls back to the element's own ref field from earlier versions. The casts there bridge the two React layouts.

```mermaid
flowchart LR
A[expressionEqual] --> D[shareValue]
B[isPlainSlotObject] --> D
C[elementRef] --> D
```

## shareValue
Lines: 81-143
shareValue is the recursive core. It returns a ReconcileResult holding either the previous value, when equal, or a new one. The order of checks is: identity through Object.is; render binding markers, which are equal when their expressions are, keeping the previous wrapper; dates compared by time; functions, which are never shared unless identical; React elements, equal when type, key, ref and reconciled props all match; arrays, rebuilt item by item with an equal flag that stays true only if every child is equal; and plain objects, handled the same way key by key. A key missing from prev marks the result unequal. Anything else returns the next value as changed.

```mermaid
stateDiagram-v2
[*] --> Identity
Identity --> Shared : Object.is true
Identity --> Marker : marker found
Identity --> Container : array or object
Marker --> Shared : same expression
Container --> Shared : all children equal
Container --> Rebuilt : a child changed
```

## reconcileSlotProps and how the crate uses it
Lines: 145-162
reconcileSlotProps is the exported entry. It takes the previous and next props, each a SlotProps or a bare string, which stands for an embedded trait reference. Two separate typeof checks handle strings, since a combined condition would leave both parameters un-narrowed. Otherwise it calls shareValue and casts the value to SlotProps, which the comment says is safe because both operands are whole props objects at this level. The slot flush sink elsewhere calls this function and skips its state write when equal is true.
