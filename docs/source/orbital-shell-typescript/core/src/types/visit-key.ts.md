## What this file is for
Lines: 1-35
This file gives the one identity of a cascade delivery. The first comment says it implements Runtime Spec Clause 5.3 and is a twin of orbital-core's dispatch_visit_key. A cascade is a chain of events triggered by earlier events, and the identity is used to spot a cycle.

isPayloadList is a private type guard for arrays. canonicalJson writes a payload value as a stable JSON string. It writes null for undefined or null, joins array items with commas inside brackets, and for an object sorts the keys with sort before mapping each to its JSON-quoted key and canonical value. Sorting makes two objects with the same fields and different insertion order produce the same text. Scalars use JSON.stringify.

dispatchVisitKey takes a trait, an event, a from state, a payload and a frame, and returns a string joined with the null character. The comment says only an exact repeat of all five is a cycle. The frame is the trait's entity row when the step is taken, so a loop whose row changed counts as progress.

```mermaid
flowchart LR
A[Trait event from] --> D[dispatchVisitKey]
B[Payload] --> D
C[Frame] --> D
D --> E[Key string]
```

## Comparing without strings
Lines: 36-60
COMPOSITE is a unique symbol, a value that is only equal to itself, used as a marker meaning this value is an object or array. canonicalLeaf returns the JSON leaf for a scalar, null for absent or non-finite numbers, or COMPOSITE for objects. sameCanonical says canonicalJson of a equals canonicalJson of b without building either string. It checks identity first, compares leaves, then compares arrays by length and element with every, and compares objects by key count and each key. This avoids serializing large entity frames.

## The visit set
Lines: 61-93
Visit is a private interface holding a payload and a frame. DispatchVisits is a class with a private readonly Map from step key to a list of visits. The step key joins trait, event and from. has looks up earlier visits for the same step and compares payload and frame with some and sameCanonical. add returns early if the visit exists, otherwise copies the top-level fields with spread and appends it. The comment says copies are shallow because a step reassigns entity fields in place and never mutates nested values.

```mermaid
classDiagram
DispatchVisits --> Visit : steps
Visit --> EventPayload : payload
Visit --> EventPayload : frame
```

The barrel file index.ts re-exports dispatchVisitKey and DispatchVisits. Hosts that run a cascade use the set to detect a repeat of the same delivery.
