## What this file is for
Lines: 1-14
This module turns a clicked DOM element into an EditFocus, the core type the builder uses to say which part of a program the author is pointing at. The rendered elements carry data-orb attributes stamped by the slot renderer, and this file reads them back. EditFocus is imported as a type from core.

traitOfElement takes an Element and uses closest with a two-selector list to find the element itself or the nearest ancestor with data-orb-trait or data-source-trait. It reads the first attribute, falling back to the second with the nullish operator, and returns null if neither exists. Optional chaining turns a missing element into undefined and then null.

## Building the focus
Lines: 15-46
deriveEditFocusFromElement finds the owning orbital: the element itself if it carries data-orb-orbital, otherwise the closest ancestor. The doc comment says EditFocus.orbital is required, so the function returns null when it cannot be found.

It reads the path and the pattern type, each with a legacy attribute as fallback. A local arrow function nearest looks up an attribute on the element or its nearest ancestor, because in a live preview the address sits on the slot wrapper, not on each nested element. It creates a focus at level node with orbital and a label picked from pattern type, trait or tag name, then assigns optional fields only when non-null: path, trait, patternType, transition, state, slot and entity. Building the object this way keeps absent fields absent.

```mermaid
flowchart LR
A[clicked element] --> B[closest orbital]
B --> C[EditFocus node]
A --> D[nearest attributes]
D --> C
```

## Taking the transition from the node
Lines: 47-61
withNodeTransition fills focus.transition from the owning node, whose one rendered transition is authoritative for its trait. An element drawn by an embedded trait keeps that trait's own transition, since the node's belongs to a different trait. ownsElement is true when the focus has no trait or its trait equals the node's. It returns a new object with the spread operator rather than mutating the focus.

The builder's preview and inspector code, defined elsewhere, calls these functions on click.

```mermaid
stateDiagram-v2
[*] --> Focus
Focus --> Own : trait matches node
Focus --> Embedded : other trait
Own --> Filled : node transition
```
