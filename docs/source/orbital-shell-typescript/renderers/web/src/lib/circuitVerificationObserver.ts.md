## What this file is for
Lines: 1-15
This module is the single TransitionObserver implementation for the web renderer. The kernel client reports each committed transition, and each rollback, to an observer; this file forwards those reports into the verification registries that live in the package's verificationRegistry module.

It imports the TransitionObserver type from the package index, several types from core, and three functions from the registry: recordServerResponse, recordTransition and serverEffectTraces. The header refers to a plan document by name; the plan itself is not in this file.

CircuitTransitionTrace is a type alias built with Parameters of the observer's onTransition method, indexed at zero. This derives the argument type from the interface rather than restating it, so the two can never drift apart.

## The observer factory
Lines: 16-51
createCircuitVerificationObserver returns an object literal with one method, onTransition. It maps each effect in the trace into an EffectTrace, copying type, args and status, and adding error and durationMs only when they are defined. The conditional spread of an empty object keeps optional fields absent rather than set to undefined.

The doc comment is candid about a gap: the kernel's effect stage does not give the observer the real per-effect outcome, so entityName, action, resultId and outcome stay unset. The declared shape of each trace is unaffected.

It then calls recordTransition with the trait name, from and to states, event, effects and a timestamp from Date.now. firedArm, guardResult and observed are added only when present.

```mermaid
flowchart LR
A[Kernel client] --> B[onTransition]
B --> C[EffectTrace list]
C --> D[recordTransition]
```

## Recording a dispatch verdict
Lines: 52-94
DispatchVerdict is a union type: either an object with a response, or an object with an error. The function recordDispatchVerdict narrows it with the in operator, which TypeScript treats as a type guard.

On the error branch it records a failed server response with an error string, using the error's name and message when it is an Error and the plain string otherwise, then returns early.

On the response branch it counts rows per entity, then scans the rejections for three codes: effect-failed, repaint-failed and cascade-capped, each turned into a readable message through flatMap, which lets one callback return an empty array to drop an item. The messages are joined with semicolons into one error string. Success is true only when the response succeeded and no effect failures were found. It also records the emitted events, with payloads when present, and effect results via serverEffectTraces. The point, per the comment, is that a rejected or throwing dispatch becomes visible to the verifier walk.

```mermaid
stateDiagram-v2
[*] --> Verdict
Verdict --> ErrorPath : error
Verdict --> ResponsePath : response
ErrorPath --> Recorded : success false
ResponsePath --> Recorded : counts and failures
```

## How the crate uses it
Lines: 94-94
The kernel client in this package creates one observer and calls recordDispatchVerdict after every dispatch. The registries they feed are defined in verificationRegistry, which is not shown here, and the verifier reads them to compare the declared circuit with what ran.
