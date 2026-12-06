## What this file is for
Lines: 1-11

This file delivers inbound webhooks to the kernel. The header cites the execution rule EXEC-INBOUND-1. A host carries a name, headers and a raw body from an inbound hook path. The kernel decides whether the name is served, which payload the handler event is delivered with, and what answer the handler's emit of its answers event produces. This function delivers the event through the host's own dispatch and writes what the kernel said, so the decisions stay in the kernel.

The imports are types only: InboundAnswer, InboundDelivery, EventRequest and EventResponse from the core package, and KernelEngine from the kernel engine file. InboundContract is a type alias using Pick on KernelEngine for five methods: findInbound, inboundPayload, inboundAnswer, credentialUnset and dispatchFailed. Picking just those methods lets a test pass a small object and documents what the dispatcher needs.

## The function
Lines: 12-34

dispatchInbound is async and takes the contract, a name, the delivery, a send function and a credential function returning a promise of a string, null or undefined. It calls findInbound. The result is one of two shapes, and the in operator tests whether it has a route key. If not, it holds a ready answer, which is returned. This is narrowing by property check.

With a route, a try block runs. When the route requires verification it fetches the credential by name. A missing, null or empty credential returns the contract's credentialUnset answer, so an unconfigured secret never lets a hook through. Then it sends the route's event to the route's orbital, with the payload computed by the contract from the route, the delivery and the credential, and the route's trait as target. The final answer is again the contract's: inboundAnswer receives the route, the emitted events and the response error.

The catch block returns dispatchFailed with the error's message, converting a non-Error value with String. The function never throws to its caller, because the host must always write some answer to the sender.

```mermaid
flowchart LR
A[findInbound] -->|no route| B[ready answer]
A -->|route| C[credential check]
C --> D[send event]
D --> E[inboundAnswer]
C -->|unset| F[credentialUnset]
```

## How the crate uses it
Lines: 34-34

Hosts that serve inbound hook paths call dispatchInbound with their own send and credential reader. The route and answer logic is defined in the kernel engine, not in this file.
