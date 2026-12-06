## What this file is for
Lines: 1-19

This file holds the path by which a deferred ask's outcome enters the kernel (EXEC-QUEUE-10). A live host's completion sink and a replayed step's scripted answer both take this path, so a replay mints, budgets and routes exactly as a live host does. It adds another impl RuntimeKernel block and imports from the resumable module, the os module and the parent.

DeliveredCompletion is a public struct recording the event and payload that ran, a failed flag, and a Result of DispatchOutcomes or DispatchError. A struct holding a Result lets the caller see both what ran and whether it failed.

## Choosing the route
Lines: 20-32

completion_route takes a CallSite, a host key and an outcome of Result with Value or OsError. It first gives gpu_complete a chance to mint a device for a gpu/device-open ask, records whether the outcome is an error, and maps through completion_event, defined in the resumable module, to a route event and payload. It returns an Option of a tuple, None when the route taken is not declared.

## Dispatching the route event
Lines: 34-128

dispatch_route runs the route event on its row. A local closure named run starts a dispatch and drives it to completion with drive_blocking, passing the answer function, which is a dyn Fn reference, a trait object for dynamic dispatch. Tuple destructuring with mut rebinds event, payload and failed so they can change later.

If the success payload breaks the route's declared contract, the dispatch returns KernelError::PayloadInvalid. A nested pattern on the Err matches it, a warning is logged with tracing, and the failure route fires with an error, kind invalid and key payload (G-CROSS-581), so the asker always hears an answer.

The other case is a success step whose own effect threw (EXEC-STEP-7). A snapshot taken before the run is restored with restore_trait, and the failure route fires instead. The thrown check uses is_thrown_failure from the completion module. Writes already handed to a store stand.

```mermaid
stateDiagram-v2
[*] --> SuccessRoute
SuccessRoute --> Delivered : step ran
SuccessRoute --> FailureRoute : payload refused
SuccessRoute --> FailureRoute : effect threw
FailureRoute --> Delivered : step ran
```

## How the crate uses it
Lines: 129-129

Hosts call completion_route and dispatch_route when a deferred ask finishes, and replay uses the same pair, so there is one door. The types CallSite, completion_event and drive_blocking are defined in the resumable module, not here.
