## What this file is for
Lines: 1-17

This file holds per-transition slot pattern types and a logging helper. The header says they are shared by the state machine hook useTraitStateMachine, which accumulates render-ui output, and by any consumer that wants the raw pattern and props pair. It explains the history: these once lived in a SlotsContext file with a React provider that kept a parallel slot store. That store was removed in favor of consolidating onto useUISlots, so only structural types and a few helpers remain.

The imports are types from the core package, the SlotPropValue type from the useUISlots hook, and createLogger from the logger package.

## The slot log and reference ids
Lines: 18-42

slotLog is a logger created for the namespace almadar:ui:slot-render. Its comment names its users: the state machine hook, the preview's server effect application, and the slot content renderer, each writing slot changes at debug level.

refIds is a WeakMap from object to number, and nextRefId is a counter starting at one. A WeakMap holds its keys weakly, so recording an object here does not keep it alive. refId takes a value that may be null, undefined or a non-object and returns a number or null. Non-objects give null. For an object it returns the stored id when present, otherwise it takes the next counter value, increments it with the postfix operator, stores it and returns it. The comment says logs use it to compare entity references across renders, for example to spot a form reset bug in which the same logical row arrives with a fresh reference each transition.

```mermaid
flowchart LR
A[object] --> B[refId]
B --> C[WeakMap refIds]
C --> D[stable number]
```

## Slot entries and sources
Lines: 44-67

SlotPatternEntry has a pattern, which is a PatternConfig or a string, and props of type ResolvedPatternProps. The comment says a bare string beginning with at-trait is a whole-slot payload that the flush step's unwrap routes as a reference to a trait frame child. SlotSource extends EventSource with the trait, state, transition and effects fields, so observers such as the verifier, a debugger and a cross-orbital tracer can attribute each render to the trait that caused it. The runtime's slot contract has a similar SlotSource type in its own file.

State machine hooks and slot renderers import slotLog, refId and these entry types. The hooks themselves are defined elsewhere.
