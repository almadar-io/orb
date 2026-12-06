## What this file is for
Lines: 1-64

This file processes one event on one trait: the composed step, and the payload checks around it. It is an impl RuntimeKernel block in the kernel module and the place where a single transition runs, before the cascade code queues what follows.

process_event is the public entry. If the kernel belongs to a session whose owner kernel exists, it forwards to the owner; otherwise it enters the lane, which serializes work on the kernel, and calls process_event_in_dispatch. The guard bound to a name with an underscore prefix keeps the lane held until the function returns. Fault::into_kernel is passed to map_err as a function path, a way to reuse a conversion without writing a closure. process_event_in_dispatch is a thin wrapper that adds a DispatchView and a follow_on flag.

process_event_composed adds an explicit callsite payload and measures. It starts cost accounting, times the step with a monotonic clock, and records a count and total nanoseconds per trait and event in a mutex-protected map using entry and or_default. saturating_sub avoids underflow. The question mark on stepped comes after the bookkeeping, so a failed step is still counted. The allow attribute silences clippy's too_many_arguments lint.

```mermaid
flowchart LR
A[process event] --> B[in dispatch]
B --> C[composed]
C --> D[unmetered]
```

## Setting up a step
Lines: 66-173

process_event_unmetered is the real step. A missing entity id becomes the singleton frame, so writes to at-entity have somewhere to live. It takes a dispatch stamp, opens a tracing span whose guard is held, logs, makes sure the trait is loaded and settles any deferred asks. The trait definition is cloned out of the registry under a read lock, and a missing trait becomes KernelError::TraitNotFound.

The current state is read, creating it from the initial state if missing, with a write lock only on the second branch. An absent payload reads as an empty object (drift D-2). A BindingContextBuilder is chained with the payload, state, user, time, current theme and nav pages, then built; setters add entropy, sealed outputs, kernel memory, introspection and the trait's config with the viewer bound. A DispatchView, if present, applies the event and history. The captured callsite payload is the explicit one or the last composed one.

The entity is read through read_trait_entity, and if I/O was suspended, the step returns Err(Fault::Suspended) so the driver can replay it later.

## Evaluating and committing the transition
Lines: 175-226

An EventPayload record is built, and the state machine evaluator is fetched. The comment explains that guards and the transition are evaluated with no state lock held, and only the chosen state is committed afterwards, because the owner's turn keeps other steps off this instance (EXEC-CONC-10) and effects run with no state lock (EXEC-QUEUE-11).

process_event_shared evaluates guards and picks the arm. If it executed, commit_transition writes the new state. The context then gets the new state and from and to names stored in Arc str values. The step site and frame are recorded in locked options around the effect run, which uses the server leg collector's attribute method when one exists, so delegated effects are attributed to the trait. The traced result is a tuple destructured after a question mark.

## Merging entity data and resolving renders
Lines: 228-342

The captured entity data from set effects is merged over the read entity, so the persisted frame is the merged row and not the partial one, avoiding reverting untouched fields. Every binding in the client-facing effects is resolved through the one canonical resolver, effect by effect with its own scope. Thrown failures are detected with is_thrown_failure and replace the results so a thrown failure stops the transition's visible effects. Relation options are injected, remote emits and the remote seed are delivered, and a refusal becomes the step's failure.

If I/O suspended while effects ran, the transition is recorded as a ProvisionalCommit and the step returns Fault::Suspended, so a replay runs the step again from the earlier state (G-CROSS-259). Otherwise the frame is written, renders recorded, and a ProcessEventResult is returned with the arm, guards, effect runs, entry record and emit source.

## The step that does not fire
Lines: 342-428

When no arm fires, the result has executed false and the state unchanged. EXEC-STEP-5 says such a step repaints the slots its state renders into. The code finds what each slot holds now (EXEC-RENDER-4): the kernel's own render, or on a client what the host painted there. If nothing is held it records the entering transition's render, otherwise it builds a list of slots and picks, per slot, the held content or the latest state effect, with filter_map and a match.

## Payload checks
Lines: 430-543

payload_rejection takes an impl IntoIterator of pairs of trait and event, with a lifetime a, and returns Option of String. It looks up each declared payload schema through a chain of and_then calls and collects failures. emit_rejection checks each emit once, where it is emitted, against its emitter's declaration (EXEC-EVAL-10). payload_failures resolves alias types in the order orbital types, program types, then entities, and calls validate_event_payload_with_context with two closures. require_payload is the entry check of an external event, which refuses before any transition runs (G-CROSS-335), turning a rejection into KernelError::PayloadInvalid. event_payload_schema returns the declared schema as a shared vector using question marks through a chain of options.

The rest of the kernel calls process_event_in_dispatch from the cascade runner and the client and server dispatch code, and the tests in client_dispatch_tests.rs reach it through dispatch. Types such as Fault, DispatchView and ProcessEventResult are defined elsewhere.
