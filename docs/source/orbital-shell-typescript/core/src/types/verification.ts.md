## What this file is for
Lines: 1-45
This file defines the wire types for the window.__orbitalVerification bridge, the single point where Playwright-based verifiers read runtime state out of a live app. The header explains the history: the shape was duplicated between the UI package's registry, which produces it, and the verify package's state bridge, which consumes it, and a field added on one side silently broke the other. Hoisting the types here closes that gap. The registry still owns the state machine and the window exposure; this module owns only the shapes both sides agree on.

CheckStatus is a union of pass, fail, pending and warn, where warn is non-fatal. VerificationCheck is an interface with an id, label, status, optional details and an updatedAt timestamp in milliseconds. The file imports types from trait, entity, expression and bus, a HopObservation type from the generated kernel wire file, and a JSON file verification-ids.json.

## Transition timeline
Lines: 46-143
EffectTrace records one effect on a transition: its type, the entity it addressed, a persist action, the result id, an outcome of success, denied or failed, the effect arguments, a status, an error, a target, a routed failure event, a duration and an optional evaluation trace. A comment explains that outcome is the one field that tells a policy denial apart from other failures, while status says failed for both for backward compatibility.

ServerResponseTrace records what the server returned for a forwarded event, including transitioned, which says whether any arm accepted the dispatch, the evaluated emitted payloads and counts. TransitionTrace records one transition with trait, from, to, event, the fired arm, the guard expression and result, the effects, an optional server response, and an optional observation of the hop. BridgeHealth and VerificationSummary give counters.

```mermaid
classDiagram
TransitionTrace --> EffectTrace : effects
TransitionTrace --> ServerResponseTrace : serverResponse
VerificationSnapshot --> TransitionTrace : transitions
VerificationSnapshot --> VerificationCheck : checks
```

## Snapshots
Lines: 144-257
TraitStateSnapshot exposes a trait's current state, declared states and events, entity data keyed by name as EntityRow arrays, the last payload, the last dispatched event with its source and timestamp, and the cascade of bus events received from the server since the last user dispatch. VerificationSnapshot gathers checks, transitions, bridge health, a summary and trait snapshots.

AssetLoadStatus is loaded, failed or pending. EventLogEntry records bus events, and the comment says the registry ring-buffers the log. GuardEvaluation and CircuitStepResult describe one played circuit step, Event then Guard then Transition then Effects, with the state before and after and the guards evaluated. ReadonlyArray marks lists the consumer may not change.

## The window bridge
Lines: 258-338
DrawableDescriptor carries only a type discriminant, and the comment explains why: the full union lives downstream in the UI package and importing it here would invert the dependency direction. OrbitalVerificationAPI is the object attached to the window. getSnapshot, getChecks, getTransitions, getBridge and getSummary are required functions. waitForTransition returns a Promise of a trace or null on timeout. Optional members such as sendEvent, getTraitState, captureFrame, getLastDrawables, assetStatus, eventLog, eventLogEpoch, eventLogDropped and clearEventLog are wired by bind and register calls, so a consumer must null-check them. The comments explain the epoch as a reset signal across page reloads and the dropped count as a way to keep an absolute cursor after the ring buffer evicts entries.

## Test ids and DOM markers
Lines: 339-413
Constants name the test ids and DOM attributes verifiers look for: PATTERN_PROP_TYPE_ERROR_TESTID, TRAIT_MOUNT_ERROR_TESTID, EMPTY_STATE_MARKER, LOADING_STATE_MARKER and VERIFICATION_DOM_ATTRS, an object written as const. ACTION_TESTID_PREFIX and the overflow id are read from the imported JSON, so the same prefix is shared with non-TypeScript code. actionTestId prefixes an event key. actionTestIdMatches checks the prefix and then accepts an exact key or a key ending in a dot and the event, which covers qualified Orbital.Trait.EVENT forms.

ActionGesture is a union of tap, long-press, swipe-left and swipe-right. gestureOf finds a gesture in the GESTURES array with a type predicate in the find callback and throws an Error for an unknown name. GESTURE_EVENT_PROPS is built with Object.fromEntries from the JSON. gestureActionTestId builds an id with the gesture before a colon, and gestureOfActionTestId parses it back, returning the gesture or null.

## Native identifiers
Lines: 414-445
NATIVE_ID_PREFIX and NATIVE_ID_SEPARATOR come from the JSON. nativeIds joins non-empty ids with the separator, and splitNativeIds splits them back and drops empty pieces. nativePatternId, nativeRowId, nativeFieldId and nativeSlotId add the matching prefix to a name or id. The native shells use these as accessibility identifiers or test tags. The barrel file index.ts re-exports the whole module.

```mermaid
classDiagram
OrbitalVerificationAPI --> VerificationSnapshot : getSnapshot
OrbitalVerificationAPI --> VerificationCheck : getChecks
OrbitalVerificationAPI --> TransitionTrace : waitForTransition
OrbitalVerificationAPI --> BridgeHealth : getBridge
OrbitalVerificationAPI --> VerificationSummary : getSummary
```
