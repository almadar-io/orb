## What this file is for
Lines: 1-50

VerificationProvider connects the verification registry to the event bus. The header says it intercepts lifecycle events named trait colon DISPATCH, trait colon event colon SUCCESS and trait colon event colon ERROR, records transitions with recordTransition, and binds the bus and a trait state getter so that a window object is populated for Playwright and other automation.

The imports are React hooks, the BusEvent, FieldValue and EventPayload types, useEventBus and useTranslate, several functions from lib/verificationRegistry, and a logger named almadar:verify. VerificationProviderProps has children, an optional enabled flag and an optional traitStateGetter that maps a trait name to its current state. PendingDispatch is a small interface holding a trait name, event, from-state and timestamp, used to pair a dispatch with its later result.

## Parsing lifecycle event names
Lines: 52-97

Three constants hold the suffixes. parseLifecycleEvent takes an event type string and returns an object or null. The return type is an inline union: a kind of dispatch, success or error, a traitName, and an optional event. For a dispatch suffix it slices off the suffix with a negative end index. For success and error it slices the suffix, finds the first colon, and splits trait name and event around it, requiring the colon to sit past index zero. Anything else returns null. Using a discriminating literal union for kind lets later code branch with narrowing.

```mermaid
flowchart LR
A[event type] --> B{suffix}
B -->|DISPATCH| C[dispatch]
B -->|SUCCESS| D[success]
B -->|ERROR| E[error]
B -->|none| F[null]
```

## Mapping server effect results
Lines: 99-138

mapServerEffectResults is exported for unit tests and is pure. It maps each raw payload to an EffectTrace. It picks a target from entityType, entity or service with the nullish operator, accepts it only as a non-empty string, and validates the action against four literal values. It reads data.id after checking data is a non-array object, with casts to EventPayload. The comment explains the server writes entityType, not entity, so reading only entity used to hide a denied or failed persist as a plain executed effect.

The outcome is denied, success or failed by nested ternaries. The returned object uses conditional spreads so absent fields are left out rather than set to undefined. Status is executed for success and failed otherwise, written with as const to keep the literal types.

## The component and its effects
Lines: 140-325

VerificationProvider decides if it is enabled: the enabled prop, else a verifier flag from verifierAttached, else a non-production Node build, with a typeof check because process does not exist in the browser. It reads the bus and the translate function, and keeps the latest t in a ref so the effect does not depend on it. A second ref holds a Map of pending dispatches.

The first useEffect returns early if disabled or if the bus has no onAny. It defines a listener that parses each event. On a dispatch it stores a PendingDispatch under a trait and event key. On success it retrieves and deletes the pending entry, reads the new state, maps client effects and server effect results into EffectTrace values, counts records per entity from the response data, extracts emitted events both as plain names and as name with payload, and calls recordTransition with the from, to, event, effects and a serverResponse summary. On error it records a transition whose to equals from and a failed server-call effect.

Object.defineProperty sets the listener's name at runtime, so the name survives minification and the bus's per-listener log can identify it. The listener is registered with onAny, a check is registered, and the unsubscribe function is returned as the effect cleanup.

Two small effects follow: one calls bindEventBus, the other bindTraitStateGetter when a getter was given. Both are skipped when disabled.

```mermaid
sequenceDiagram
participant Bus
participant Listener
participant Pending
participant Registry
Bus->>Listener: trait DISPATCH
Listener->>Pending: store from state
Bus->>Listener: trait event SUCCESS
Listener->>Registry: recordTransition
```

## How the crate uses it
Lines: 327-330

The component renders its children unchanged and has a displayName. OrbitalProvider wraps the tree with it, passing the verification flag. The registry functions and the EffectTrace type are defined in lib/verificationRegistry.
