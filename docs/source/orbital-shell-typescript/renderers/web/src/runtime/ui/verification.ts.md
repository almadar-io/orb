## What this file is for
Lines: 1-63

This file is the renderer-agnostic bridge that exposes the object window.__orbitalVerification, the single observation point that Playwright-based verifiers use to read state from a live app and send events into it. The header says the wire types live in the core package and this module owns only the exposure plumbing, so any UI library can fill the same contract. Renderer-specific state such as transition traces is left empty by default, and two bindings are required of every renderer: the event bus and a trait state getter.

The imports are ten types from the core package and createLogger. MAX_EVENT_LOG is 200, a cap so the rolling event log does not grow without bound. A declare global block augments the Window interface with an optional __orbitalVerification property of type OrbitalVerificationAPI, which is how TypeScript lets code add a property to a built-in type.

EMPTY_SUMMARY is a constant with zero counts, and emptySnapshot returns an empty VerificationSnapshot with empty arrays and a null bridge.

## The bus type and the API object
Lines: 65-104

VerificationBus is an interface with an emit function and an optional onAny that returns an unsubscribe function. It is structural, so any bus with that shape plugs in, including the runtime's own.

ensureVerificationApi returns undefined when there is no window, which covers server rendering and tests. If the property is missing it creates an object with default readers: getSnapshot, getChecks, getTransitions, getBridge, getSummary, waitForTransition that resolves null, and getTraitSnapshots. It is idempotent, so an existing object is returned unchanged and a renderer that registered richer readers keeps them. getOrbitalVerification returns the object or undefined.

```mermaid
flowchart LR
A[ensureVerificationApi] --> B[window object]
C[bindEventBus] --> B
D[bindTraitStateGetter] --> B
```

## Binding the bus and the getter
Lines: 106-169

bindEventBus first ensures the API. It assigns sendEvent, which takes an event, a payload and a trait scope. An event already starting with UI colon is used as is. With a scope it becomes UI colon scope dot event, matching the codegen subscription keys. Otherwise it becomes UI colon event. The function logs the keys of the payload and calls eventBus.emit.

It then creates an event log array, assigns it to the API as eventLog, and assigns clearEventLog, which sets the length to zero. If the bus has onAny, it registers a logger that pushes the type, payload and a timestamp while the log is under the cap. Object.defineProperty sets the function's name so it survives minification and per-listener diagnostics can name it.

bindTraitStateGetter ensures the API and assigns the getter to getTraitState so automation can read a trait's state by name.

```mermaid
sequenceDiagram
participant Verifier
participant Window
participant Bus
Verifier->>Window: sendEvent name payload
Window->>Bus: emit UI key
Bus->>Window: onAny logs entry
```

The ui index re-exports these functions. The React VerificationProvider has its own registry and also binds the bus, while this module serves any other renderer.
