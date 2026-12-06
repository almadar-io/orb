## What this file is for
Lines: 1-9
This file wraps the kernel client behind a dynamic import. The header explains the purpose: the adapter code is fetched only when a circuit runs the kernel engine, so a host on the default js engine ships none of it. Calls made before the chunk arrives are held and replayed in call order. It imports only types from kernel-client, so the real module is not pulled into the main bundle.

## createLazyKernelClient and the held promise
Lines: 10-14
createLazyKernelClient takes KernelClientOptions and returns a KernelClient. It starts a dynamic import of kernel-client and chains a then that calls createKernelClient and stores the result in the variable loaded. A promise is a value that settles later, and chaining on it is what keeps every call in order. The line after it attaches an empty catch so a failed load does not raise an unhandled rejection, while every call that chains on the same promise still sees the failure.

```mermaid
sequenceDiagram
participant Host
participant Lazy as LazyClient
participant Chunk as kernel-client
Host->>Lazy: dispatch
Lazy->>Chunk: import
Chunk-->>Lazy: KernelClient
Lazy->>Chunk: replay dispatch
```

## Async methods
Lines: 15-27
Most methods are one-line closures of the form client.then(c => c.method(...)). The store field is copied straight from the options, because it already exists before the chunk loads. The methods covered are dispatch, dispatchProgress, foldHostDispatch, the three deliver functions, dispatchMount, routeMounts, pageCircuit, enter, leave and frame. Each returns a promise, which matches the interface they implement, and each forwards its arguments unchanged.

## Frame and trace subscriptions
Lines: 28-33
startFrames returns a stop function synchronously, but the real client does not exist yet. A local variable stop and a boolean stopped solve this. When the chunk arrives, startFrames is called only if stopped is still false. A closure captures both variables, so the returned function can cancel a start that has not happened yet.

## Synchronous reads and trace streams
Lines: 34-47
framePause, frameResume, traitState, sessionTheme, traitConfig and traitSurface are synchronous in the interface, so they cannot wait. They read loaded with optional chaining, which gives undefined until the chunk is ready. This matches the doc comments in kernel-client that say undefined before the WebAssembly loads. traceStream repeats the stop and stopped pattern used by startFrames.

The rest of the crate calls this where a circuit may choose the kernel engine. The consumers of KernelClient are defined elsewhere, and they do not need to know whether they hold the lazy wrapper or the real client.

```mermaid
flowchart LR
A[createLazyKernelClient] -->|import| B[createKernelClient]
A --> C[KernelClient]
B --> C
```
