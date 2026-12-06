## What this file is for
Lines: 1-66
This file provides the page scoped event bus as a React context. Components emit and listen to named events through it, and the trait state machine subscribes on the same bus, which is how a button press reaches the runtime. The imports bring in React hooks, bus types from the types folder, core types, setGlobalEventBus from the useEventBus hook file, a logger from @almadar/logger and subscriberTag from a sibling file. Two named loggers, one for emit and one for subscribe, gate output by namespace.

EventBusContextTypeExtended is an interface that extends the base context type with two deprecated selection methods, kept for compatibility. The next block uses a declare global statement to add a var named __almadarUiEventBusContext to globalThis. EventBusContext is created with the nullish coalescing and assignment pattern: reuse the global slot if present, else create the context and store it there. The comment explains why: bundlers may duplicate this module, and each copy would make its own context object, so a provider in one copy could not serve a hook in another. A global slot keeps the identity of the context unique.

```mermaid
flowchart LR
A[globalThis slot] --> B[EventBusContext]
B --> C[EventBusProvider]
C --> D[useEventBus]
```

## Provider state and emit
Lines: 68-218
EventBusProviderProps has optional children, a deprecated debug flag and an isolated flag. listenerTags is a module level WeakMap from listener function to a tag string, which does not keep listeners alive. Inside the component, useRef holds a Map from event type to a Set of listeners, a Set of wildcard listeners, and a flag so the deprecation warning logs once. Refs are used because changing them must not re-render.

emit is a useCallback with no dependencies. It builds a BusEvent with type, payload, a timestamp and source, logs counts at debug, then copies the Set into an array before looping, so a listener that unsubscribes during delivery does not disturb iteration. Each call is wrapped in try and catch, so one failing listener is logged and the rest still run. Specific listeners run first, then wildcard listeners.

## Subscribing
Lines: 220-282
on creates the Set for a type if needed, adds the listener, records a tag if subscriberTag finds one, and returns an unsubscribe closure that deletes the Set when it is empty. once wraps a listener in one that removes itself before calling, then delegates to on. hasListeners reports whether a type has any. onAny adds to the wildcard Set. Each Unsubscribe is a function returned for cleanup.

## Context value and global bridge
Lines: 284-324
useMemo builds the context value from the stable callbacks, so consumers do not re-render needlessly. A useEffect registers the value with setGlobalEventBus so shell components that use the global bus reach the same bus, and its cleanup sets it to null. An isolated provider skips this, so a sandboxed preview does not take over the host's bus. The component returns the context provider, and the last line re-exports the context type with the type keyword.

The useEventBus hook, TraitScopeProvider and the runtime listeners, defined elsewhere, consume the context, and the core index re-exports this file.

```mermaid
sequenceDiagram
participant C as Component
participant B as EventBusProvider
participant L as Listener
C->>B: emit type payload
B->>L: event
L-->>B: returns
```
