## What this file is for
Lines: 1-19

RenderSlotContext records which UI slot the current subtree renders into. The header says the default is main, because a compiled app's page body renders patterns directly with no slot renderer, so having no provider means the main slot. Exceptional hosts declare themselves: the runtime path's UISlotComponent provides its slot name, and the compiled path's ModalSlot and DrawerSlot provide modal and drawer.

The comment gives one consumer: DetailPanel feeds the loaded record's title into the navigation crumb only from the main slot, so a modal or drawer does not relabel the page's crumb.

## Context, provider and hook
Lines: 16-34

The context is created with createContext and a default of the string main, so a missing provider is a valid state and not an error. RenderSlotProviderProps has slot and children. RenderSlotProvider is typed as React.FC of those props and renders the context's Provider with value set to slot. It gets a displayName.

useRenderSlot returns useContext of the context, a string. Consumers compare that string to decide slot-sensitive behavior. A context with a sensible default avoids provider boilerplate for the common case.

```mermaid
flowchart LR
A[RenderSlotContext] --> B[RenderSlotProvider]
A --> C[useRenderSlot]
B -->|slot name| D[Subtree]
C -->|reads| D
```

## How the crate uses it
Lines: 34-34

Slot hosts such as UISlotComponent, ModalSlot and DrawerSlot wrap their subtrees in RenderSlotProvider, and components such as DetailPanel call useRenderSlot. Those components are defined in other files.
