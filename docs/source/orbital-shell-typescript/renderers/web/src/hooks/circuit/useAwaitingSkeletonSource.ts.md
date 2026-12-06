## What this file is for
Lines: 1-16
This file builds the source of loading skeletons for a circuit. When a trait sends to the server and waits for the answer, the client kernel keeps an awaiting entry in the store until the answer is folded in or an error arrives. This hook turns those entries into the skeleton a slot or a trait should show. The compiler predicts which slot or trait frame will render what for each transition, and stores it as awaitRender entries.

The imports are useMemo, the AwaitRenderSchema value and AwaitRender type from @almadar/core, the CircuitSurface type, the CircuitStore type and the AwaitingSkeletonSource type from the providers folder. A schema value is a runtime validator, here probably built with a validation library, while the types are compile time only.

## The hook
Lines: 17-40
useAwaitingSkeletonSource takes the store, a trait index and an optional ReadonlySet of embedded traits, and returns an AwaitingSkeletonSource built inside useMemo, so the object is stable while the three inputs stay the same.

Inside, activeRenders is a closure that loops over store.awaiting.list(). For each awaiting entry it finds the trait's transitions in the index by name, using optional chaining and a fallback to an empty array, then finds the one whose event and from state match. If that transition has an awaitRender, the code parses it with the schema array validator and spreads the entries into the result list.

The returned object has four members. forSlot finds a render for a slot whose trait is not embedded, because embedded traits render inside frames and never into a top level slot, and returns its skeleton. forTrait finds a render by trait name. subscribe forwards to the store's subscribeAll, and getVersion to the store's version, which is the shape an external store subscription wants.

```mermaid
sequenceDiagram
participant S as Slot
participant H as skeleton source
participant T as store awaiting
S->>H: forSlot name
H->>T: list
T-->>H: awaiting entries
H-->>S: skeleton
```

A provider in the circuit code, defined elsewhere, supplies this source to the slot renderers.
