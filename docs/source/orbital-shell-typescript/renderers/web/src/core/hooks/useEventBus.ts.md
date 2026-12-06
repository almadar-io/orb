## What this file is for
Lines: 1-43
useEventBus is the hook every interactive atom uses to emit and receive events. The header says it connects to the EventBusProvider in real apps and falls back to a simple in-memory bus for design system and Storybook use. The file imports the context from the provider, the trait scope chain hook, the bus types, EventPayload from the core package, and createLogger. Three loggers are created with names, one for the bus, one for subscriptions and one for trait scope.

It re-exports types, and one alias is marked deprecated with a doc tag. A declare global block adds an optional __kflowEventBus field to Window, using declaration merging.

## Global bridge and fallback bus
Lines: 45-153
The long comment explains the window global: it lets components in different packages share one bus. Resolution has three levels, the React context first, the window global second, and the fallback last. setGlobalEventBus and getGlobalEventBus guard window access with typeof, which keeps them safe on a server.

fallbackListeners is a Map from event type to a Set of listeners, and fallbackAnyListeners is a Set for wildcard listeners. fallbackEventBus is an object typed EventBusContextType with five methods. emit builds a BusEvent with the type, payload, a timestamp and the source, logs a debug entry, and calls each handler inside try and catch, so one failing listener does not stop the others. It then calls the wildcard listeners the same way. on adds a listener and returns an unsubscribe function, which also removes the empty set. once wraps the listener so it removes itself first. hasListeners checks the set size, and onAny adds a wildcard listener.

```mermaid
flowchart LR
A[React context] --> D[useRootEventBus]
B[window global] --> D
C[fallbackEventBus] --> D
```

## useEventBus and trait scoping
Lines: 159-279
useEventBus gets the root bus and the chain of trait scopes. The long comments explain the reason. Buttons and forms emit bare keys such as UI colon X, but the state machine listens to a qualified key that includes the orbital and trait names. So when the component is under a trait scope provider, the hook returns a wrapper whose emit adds those names.

With an empty chain, the wrapper passes emit through, but logs a warning for a sourceless bare key, since that click would reach no machine. A machine-originated emit with a trait in its source is bare by design.

With a chain, the emit handler checks for the UI prefix. It splits the tail on dots to find the bare event name: a qualified key has the event after the first two segments. It builds a Set of keys, the original qualified key if any, and one qualified key per scope on the chain, innermost first. This fan-out is what makes an embedded trait's emit also reach the host trait. When more than one key exists, a single shared source object is used so that ingress can deliver the event to a host trait only once. Everything is wrapped in useMemo, so the returned bus is stable while the base bus and chain do not change.

useRootEventBus returns the bus without any rewriting, using the nullish coalescing operator for the three-level fallback.

## Convenience hooks
Lines: 297-359
useEventListener takes an event name and a handler. It stores the handler in a ref updated every render, and subscribes in an effect with a wrapper that reads the ref, so the subscription is not recreated when the handler changes. The cleanup calls the unsubscribe function if it is one. useEventSubscription is an alias, kept for older code. useEmitEvent returns a memoized emit function. The default export is useEventBus. Almost every atom in the crate, such as Switch and Stack, calls this hook.
