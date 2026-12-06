## What this file is for
Lines: 1-4

This file holds two small async helpers for tests of hooks that run a circuit on the kernel. It imports expect from vitest, act and waitFor from the React testing library, and the type CircuitKernelHandle from the useCircuitKernel hook, which is defined elsewhere. Both helpers wait until the kernel has answered, because nothing mounts or dispatches before that.

## circuitReady
Lines: 5-8

circuitReady takes a result object of the shape the testing library's renderHook returns, with a current field holding a CircuitKernelHandle, and returns a Promise of void. It calls waitFor, which retries a callback until it stops throwing or a timeout passes, and the callback is an expect that the circuit's status equals ready. Reading through result.current each time matters, because the field is replaced on every render and a captured value would go stale.

## machineReady
Lines: 10-14

machineReady is for a mounted useTraitStateMachine hook. Its parameter type is narrowed with an indexed access type, CircuitKernelHandle with the key circuit in brackets, so it accepts anything exposing that one field. It waits for the same ready status, then runs an empty async function inside act. act flushes pending React updates and effects, so the traits are subscribed and entered before the test continues.

```mermaid
sequenceDiagram
participant Test
participant circuitReady
participant Hook
Test->>circuitReady: result
circuitReady->>Hook: poll status
Hook->>circuitReady: ready
circuitReady->>Test: resolved
```

Tests of circuit hooks in the web renderer call these helpers right after rendering the hook.
