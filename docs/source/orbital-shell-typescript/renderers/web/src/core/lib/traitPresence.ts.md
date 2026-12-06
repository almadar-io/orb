## What this file is for
Lines: 1-37
This file tracks which traits have rendered output on screen. A visible tick in the language asks this question before it fires. A trait is absent when nothing it renders is mounted, on-screen when any of its output is near the viewport in a visible tab, and off-screen otherwise. Only watched traits are tracked, because TraitScopeProvider wraps a trait's output in a layout neutral display contents element only while a tick runner watches that trait.

TraitPresenceState is a union of three string literals. TraitPresence is an interface of five methods: watch, isWatched, subscribe, attach and state. Watch and subscribe and attach each return a release function, a common pattern for cleanup. NEAR_VIEWPORT is a margin of 200 pixels. boxesOf walks an element's children and recurses through display contents layers so the real boxes are found, using a spread push.

```mermaid
classDiagram
TraitPresence <|-- createTraitPresence
TraitPresence : watch
TraitPresence : attach
TraitPresence : state
```

## The registry factory
Lines: 39-110
createTraitPresence is a factory function that returns an object literal implementing the interface, with state held in closure variables rather than a class: a Map of watch counts, a Set of listeners, a Map of intersection results, a Map of output elements per trait and a lazily created IntersectionObserver. The io helper creates the observer only when the API exists, so server rendering is safe.

watch increments reference counts and returns a closure that decrements them, deleting an entry at zero. attach builds the set of boxes for a wrapper, syncs it by unobserving removed boxes and observing new ones, and watches the wrapper with a MutationObserver on child list changes. The returned function disconnects and clears everything. state loops over the traits, treats a hidden document as not intersecting, returns on-screen on the first intersecting element, and otherwise off-screen when something rendered or absent when nothing did.

## The document registry and groups
Lines: 112-125
documentPresence is a module variable assigned with the nullish assignment operator, so getTraitPresence creates the one registry for the document on first call. presenceGroup takes a trait index with a byName map, typed with Pick to take only the shared and frameKey fields of TraitSurface, a type defined in the kernel-wire module. A trait that is not shared is its own group; a shared one returns every trait with the same frame key.

```mermaid
flowchart LR
A[getTraitPresence] --> B[createTraitPresence]
C[presenceGroup] --> D[state]
B --> D
```

The tick runner and TraitScopeProvider, defined elsewhere, use this registry, and the core index re-exports it.
