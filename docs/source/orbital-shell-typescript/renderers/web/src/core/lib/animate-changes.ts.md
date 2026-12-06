## What this file is for
Lines: 1-31
This module makes content changes inside a container ease in instead of switching in a single frame. New elements fade and rise, changed text rolls, pushed blocks glide to their new place, and the container height eases. Timing comes from the theme's duration and easing custom properties, and motion is off under reduced motion, which happens inside motionTiming from the sibling motion-tokens module.

Three small helpers come first. ownMotion returns true for an element inside an item-move wrapper or one whose class matches an almadar-enter pattern, so rows with their own animation are left alone. boxesOf handles display contents wrappers, which have no box to animate, by recursing through boxedChildren; the two functions are mutually recursive. GHOST_STYLE is a readonly tuple declared with as const, which keeps its entries as literal types so they can index the computed style.

```mermaid
flowchart LR
A[ownMotion] --> B[settle]
C[boxesOf] --> B
D[roll] --> B
E[useAnimateChanges] --> B
```

## Rolling text
Lines: 28-77
roll takes an element, the old text and a timing object. It measures the element, reads its layout scale, and builds a fixed position holder span with a ghost span inside it, copying typography from the computed style. The holder is appended to document.body, outside React's tree, so React never sees it. Two Web Animations API calls run: ghost.animate slides the old text up and out, and el.animate slides the new text up and in. The finish and cancel listeners remove the holder, so no leak remains. The check on out being undefined guards environments where animate returns nothing.

textOnly is a type guard, a function whose return type is a predicate el is HTMLElement, which narrows the type at the call site.

## Settling added and changed nodes
Lines: 78-107
settle reads the timing and returns early when motion is off. For each added element it skips those with their own motion or contained in another added element, then animates each box with a fade and six pixel rise. For each changed element it rolls the text when the old text differs and the element holds only text, and otherwise does a quick opacity pulse. Its arguments are a Set and a Map, standard collections with identity keys. Point is a small interface, and blocks collects the boxes of elements marked with a data-pattern attribute.

## Gliding and height easing
Lines: 108-191
glidePushed gives blocks a FLIP style move: it records each block's position relative to the container, and on the next change animates from the difference back to none with the composite add mode, so it layers on top of other transforms. It skips blocks already animating and subtracts an ancestor's already applied offset, so nested blocks move once.

easeHeight watches the container's children with a ResizeObserver, not the container itself, so the animated height does not feed back. A MutationObserver re-targets the watched list when children change. It returns a cleanup function, a closure that disconnects both observers.

## The hook
Lines: 192-231
useAnimateChanges takes a ref and an enabled flag. One useEffect starts easeHeight and returns its cleanup. A second creates a MutationObserver over the subtree that classifies records: added nodes, replaced text nodes and characterData changes with their old values. It then calls glidePushed and settle. The cleanup disconnects, and the places Map is shared between the initial measure and the observer through a closure.

The core index re-exports this module, and container components call the hook. Those callers live elsewhere.

```mermaid
sequenceDiagram
participant D as DOM
participant O as MutationObserver
participant G as glidePushed
participant S as settle
D->>O: records
O->>G: places
O->>S: added and changed
```
