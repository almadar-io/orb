## What this file is for
Lines: 1-25
This file holds two hooks that connect the event bus to a trait's state machine: useUIEvents and useTraitListens. The header explains the naming. Events on the bus are named UI: then the trait name, a dot and the event. That mirrors the listens grammar of the language, so producer and consumer share one namespace and a trait from another orbital cannot be reached by mistake.

It imports React hooks, beginPending, endPending and useEventBus from the renderer core, claimDelivery from lib/bus-claim, and the BusEvent and EventPayload types from core. UI_PREFIX is the constant UI: used to build keys.

## useUIEvents
Lines: 27-56
The hook is generic over E extends string, the trait's event names. It takes a dispatch function, a trait name, a readonly list of valid events and an optional bus instance for tests. The bus is the passed one or the default, chosen with the nullish coalescing operator.

The valid events are sorted and joined into a string, and useMemo uses that string as its only dependency, so the generated trait hooks that pass a new inline array every render do not cause a resubscription. A comment marks the dependency as deliberate.

## The subscription handler
Lines: 58-97
For each event the effect builds a handler and subscribes with eventBus.on to the key made of the prefix, trait name and event. The handler first skips echoes: when the event's source says it was dispatched by this trait's bridge, it returns, preventing an infinite loop. The comment explains why it checks the dispatched flag and not the fromBridge flag: server emit cascades carry fromBridge but not dispatched, and those must still reach the trait.

Next it asks claimDelivery whether this trait should take the event, and returns if not. It then reads an optional pendingKey from the source, calls dispatch, and if both a key and a Promise are present, calls beginPending, and after the promise settles, endPending, using finally. The void keyword marks the promise as intentionally not awaited. The control's busy state therefore spans the dispatch. The effect collects the unsubscribe functions and calls each on cleanup.

```mermaid
sequenceDiagram
Component->>EventBus: emit UI Trait.EVENT
EventBus->>useUIEvents: handler
useUIEvents->>claimDelivery: source and trait
useUIEvents->>dispatch: event and payload
```

## useTraitListens
Lines: 100-156
TraitListenSpec holds a sourceKey, a qualified Trait.EVENT or Orbital.Trait.EVENT string, and a trigger of type E. The comment says the compiler resolves a listens block to typed sources and generated code makes one useTraitListens call per trait. This hook replaced an older bare-event fan-out that lived inside useUIEvents.

The hook builds a stable key from the sorted source-to-trigger pairs, memoizes the list on it, and subscribes to UI: plus each source key. Its handler simply dispatches the local trigger with the event's payload. No source filtering is needed, since the qualified key already carries the source. Cleanup unsubscribes.

Generated code elsewhere calls these hooks; how the bus and bridge are built is defined elsewhere.
