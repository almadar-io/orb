## What this file is for
Lines: 1-22
This file builds the source that resolves entity bindings in rendered patterns, such as the data an organism shows for its trait. It reads the circuit store's frames, which hold each trait's entity row, and subscribes to the store through useSyncExternalStore. It replaces an older design with two parallel tracks. Frames are already keyed by the kernel's frame key: a shared entity uses a shared prefix key, and an unshared trait uses its own name. So traits bound to one shared entity read and write the same frame, with no separate store, and they lay their own intrinsic frame, held under the trait's name, over it. The config is the kernel's own resolved config.

The imports are React's useMemo and useSyncExternalStore, the EntityRow type from core, and types from the circuit libraries and the EntityBindingContext provider. EMPTY_ENTITY is one shared empty row, so a missing entity always returns the same object.

## The hook
Lines: 24-66
useEntityBindingSource takes the store, the trait index and an optional kernel typed as a Pick of two methods, traitState and traitConfig. The first statement calls useSyncExternalStore with the store's subscribe and getVersion and ignores the result. The comment explains that the store has one global version counter, so the hook re-renders once per circuit commit, and each consumer's own subscription still repaints only when its own snapshot changes.

useMemo then builds the source object with four members. getEntitySnapshot finds the trait's frame key, reads the shared frame, reads the trait's own frame when the keys differ, and merges them with spread so own fields win. A Map of snapshots holds the previous copy per trait, and if the fields are the same it returns the previous object, so the identity changes only when the data does. getConfig returns the kernel's trait config only for traits in the program. getState reads the kernel's trait state, or the store's state when there is no kernel, with a nullish fallback to an empty string. subscribe ignores the trait name and forwards to the store.

```mermaid
flowchart LR
A[CircuitStore frames] --> B[getEntitySnapshot]
C[KernelClient] --> D[getState]
C --> E[getConfig]
B --> F[EntityBindingSource]
```

## Comparing fields
Lines: 68-75
sameFields is a plain function that compares two rows key by key with Object.is, after checking the key counts. Object.is is a strict equality that also tells NaN apart from zero cases correctly, which suits change detection.

The provider that supplies the binding context, defined elsewhere, uses this hook, and rendered patterns read bindings from it.
