## What this file is for
Lines: 1-44

UISlotContext provides the UI slot manager to a React tree. The header says traits use it to render content into slots through render_ui effects, and shows a usage example with a provider at the root and a hook that calls render with a target, pattern and props, and clear to remove it.

The file imports the hook useUISlotManager and a set of types from hooks/useUISlots: UISlotManager, UISlot, SlotContent, SlotProps, SlotPropValue, SlotCallback, SlotRenderConfig and SlotChangeCallback. The actual manager is defined in that other file. Here the context is created with a default of null, typed as UISlotManager or null.

## The provider
Lines: 45-69

UISlotProviderProps has only children. UISlotProvider calls useUISlotManager to create the manager, then passes it through useMemo keyed on itself, which keeps the same reference between renders. The memo is redundant for identity but documents the intent. It renders the context Provider around its children. Any component that uses traits with render_ui effects must sit under it.

```mermaid
flowchart LR
A[useUISlotManager] --> B[UISlotProvider]
B --> C[UISlotContext]
C --> D[useUISlots]
```

## The read hooks
Lines: 71-144

useUISlots reads the context and throws an Error with a message telling the developer to wrap the tree in UISlotProvider. The throw also narrows the type from null, so the return type is plain UISlotManager.

useTraitPaints takes a trait name that may be undefined and returns how many transition paints that trait has made, or zero outside a provider or trait. It reads the context directly, builds a subscribe function with useCallback that calls manager.subscribeTraitPaints or returns a no-op, and passes it with a snapshot function to useSyncExternalStore. That hook reads external mutable state in a way that stays consistent while React renders.

useSlotContent takes a slot name, destructures getContent from useUISlots and returns the slot's content or null. useSlotHasContent does the same with hasContent and returns a boolean. Both are thin selectors over the manager.

```mermaid
sequenceDiagram
participant Component
participant useUISlots
participant UISlotManager
Component->>useUISlots: call
useUISlots->>UISlotManager: from context
Component->>UISlotManager: render or clear
```

## Exports and use in the crate
Lines: 146-160

The file ends by exporting UISlotContext together with the eight types, using inline type modifiers on re-exports so they vanish at runtime. Consumers can import both the context and the slot types from this one module. Slot renderers and trait hooks use these hooks, and the slot types are defined in hooks/useUISlots.
