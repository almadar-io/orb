## What this file is for
Lines: 1-66
This file wraps a trait's rendered subtree with its owning orbital and trait names. Pure components inside, such as Button and Form, keep emitting bare events like UI:X. The wrapper returned by the useEventBus hook, defined elsewhere, reads this scope and rewrites bare keys into the qualified UI:Orbital.Trait.X form that the trait state machine listens to. The runtime path mounts it at the slot boundary, and generated code mounts it around each trait view.

The long header explains nesting. When a trait embeds another trait, the embedded view sits inside the host's subtree and adds its own provider, so the context carries a chain of scopes, innermost first, and an emit fans out to every scope on the chain so host subscribers hear it.

TraitScope is an interface of orbital and trait strings. TraitScopeChain is a readonly array of them. EMPTY_CHAIN is created with Object.freeze and cast, a single stable empty array. The comment says a fresh empty array each call caused an infinite rerender, because useMemo dependencies compare by identity. TraitScopeContext holds the chain or null.

```mermaid
flowchart LR
A[TraitScope] --> B[TraitScopeChain]
B --> C[TraitScopeContext]
D[EMPTY_CHAIN] --> E[useTraitScopeChain]
```

## The provider
Lines: 68-111
TraitScopeProvider reads the parent chain and builds its value with useMemo, prepending its own scope so order stays innermost first. It then uses useSyncExternalStore against the presence registry from the traitPresence module to learn whether any tick runner watches this trait. If watched, it wraps children in TraitPresenceRoot, otherwise it renders them directly, so ordinary programs add no extra DOM element. The module level presence constant is assigned after the function in source order, which works because it is used only when the component runs.

TraitPresenceRoot renders a Box atom with class contents, which makes it layout neutral, and a data attribute naming the trait. A layout effect attaches the element to the registry and returns the detach function as cleanup.

## Reading the scope
Lines: 113-134
useTraitScopeChain returns the context or the empty chain. useTraitScope returns the first entry or null for callers that need only the nearest scope. The component is also the default export.

```mermaid
sequenceDiagram
participant B as Button
participant H as useEventBus
participant S as Scope chain
B->>H: emit UI:X
H->>S: qualify key
S-->>H: UI:Orbital.Trait.X
```

The core index re-exports this module, and the event bus hook and slot renderer elsewhere consume it.
