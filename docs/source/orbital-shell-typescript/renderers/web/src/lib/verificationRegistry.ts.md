## What this file is for
Lines: 1-55
This is the verification registry. Its header says it tracks runtime verification checks and transition traces and provides four things: a checklist of pass or fail checks, a full transition timeline with effect results, a snapshot of the server bridge's health, and a window.__orbitalVerification object for Playwright and other automation. It imports a logger, the DrawableNode type, a long list of wire types from core and the EventTransport type. The export type block re-exports the wire types so existing consumers keep working, and its comment says new code should import from core directly.

## Shared state on window
Lines: 57-113
MAX_TRANSITIONS is 500. TraitSnapshotGetter is a function type returning a TraitStateSnapshot, which each trait logic hook registers on mount. RegistryState is an interface with a Map of checks, an array of transitions, the bridge health, a Set of listeners and a Map of trait snapshot getters. getState keeps the single state object on window, so it survives duplicate module instances in Vite development, creating it on first use. When there is no window it returns a fresh object, which is the server rendering fallback. notifyListeners calls every listener and then refreshes the window API.

```mermaid
flowchart LR
A[getState] --> B[checks]
A --> C[transitions]
A --> D[bridgeHealth]
A --> E[2 more fields]
```

## Checks and the transition timeline
Lines: 115-266
registerCheck stores a check with a default pending status. updateCheck changes an existing check or creates one. getAllChecks lists them. attachTimelineReader increments a counter and returns a function that decrements it only once, guarded by a local flag. timelineRead is true when a reader is attached or a verifier is attached, since unread the timeline would hold every payload. recordTransition returns early when nobody reads. Otherwise it builds an entry with a generated id from Date.now and a random base-36 string, logs it, pushes it and drops the oldest entry past the cap. Omit removes the id field from the parameter type.

Then it auto-validates. For an INIT event it passes when the effects have a fetch or a set on an entity field. Otherwise, if the trait renders entity data, it looks for a sibling trait that seeded the shared entity, and fails with a message if none did. Failed effects register a failing check.

## Server responses
Lines: 268-376
recordServerResponse builds a ServerResponseTrace and a synthetic transition entry whose trait name is server plus the orbital name, with the response's effect traces so that denied persists show up. It pushes the entry only when someone reads, and registers a failing check on an error. serverEffectTraces maps each server effect result to an EffectTrace, working out a result id with a chain of type checks and building the object with conditional spreads that include a key only when the value exists. The outcome is denied, success or failed. recordOrbitalResponse records one answered leg. recordingTransport returns a new EventTransport that wraps the original: it binds optional methods, copies the rest, and its send awaits the real send and records the answer. This is a decorator, an object that adds behavior around another object of the same type.

```mermaid
sequenceDiagram
participant Client
participant Wrapper as recordingTransport
participant Transport
Client->>Wrapper: send
Wrapper->>Transport: send
Transport-->>Wrapper: response
Wrapper->>Wrapper: recordOrbitalResponse
Wrapper-->>Client: response
```

## Bridge health, summary and snapshots
Lines: 378-461
updateBridgeHealth stores a copy of the health and registers a server-bridge check that passes when connected and fails otherwise with the last error. getBridgeHealth returns a copy. getSummary counts checks by status. getSnapshot returns checks, transitions, bridge, summary and trait snapshots. getTraitSnapshots calls each registered getter inside try and catch, logging and skipping one that throws so a broken trait cannot poison the rest. subscribeToVerification adds a listener and returns the remover.

## The window API
Lines: 463-554
The declare global block adds an optional __orbitalVerification property to Window. defaultGetTraitState reads a trait's current state from its snapshot getter and returns undefined on a missing getter or a throw. verifierAttached reads the __ALMADAR_VERIFY__ flag the verifier sets before the bundle runs. exposeOnWindow creates the API object on first call with the readers and waitForTransition, and on later calls adds readers that an older bundle might lack. waitForTransition returns a Promise that resolves at once with an existing match, otherwise subscribes and resolves with the first match or null at the timeout, which defaults to ten seconds. The timeout callback refers to unsub before it is assigned, which works because the callback only runs later.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Found : transition recorded
Waiting --> TimedOut : timeout
Found --> [*]
TimedOut --> [*]
```

## Binding hooks for automation
Lines: 556-693
bindEventBus exposes sendEvent on the window API. It builds a bus key with a UI prefix, using the trait scope when given. When a verifier is attached it creates a ring-buffered event log of up to 5000 entries that evicts the oldest on overflow and counts the drops, with an epoch nonce the verifier uses to detect resets. It subscribes a named logger to the bus, setting the name with Object.defineProperty so minification keeps it. bindConfigApplier sets applyConfig and returns a remover that checks identity before deleting. bindTraitStateGetter overrides getTraitState. registerTraitSnapshot stores a getter per trait, replacing an earlier one, and its returned remover only deletes when the stored getter is still its own.

## Canvas hooks and clearing
Lines: 695-762
bindCanvasCapture sets captureFrame so the verifier can snapshot canvas content. bindLastDrawables sets a reader of the last drawable list. updateAssetStatus records load status per url on the window object. clearVerification empties checks and transitions and resets the bridge health. The module calls exposeOnWindow when it is imported. Game organisms, trait hooks, the verification provider and the verifier scripts use this registry, and they are defined elsewhere.
