## What this file is for
Lines: 1-6

This file builds a test transport that imitates the hosted playground's stateless topology. It imports the OrbitalSchema type from the core package, createInProcessTransport and the EventTransport type from the shell-runtime package, nativeMemoryPersistence and openLocalKernel from the runtime index, evaluateOnKernel and the KernelEngine type from shell-runtime, and loadTestKernel from the sibling kernel-engine file.

## The transport function
Lines: 7-22

The doc comment says the program is registered once and every request runs on a fresh session of it, made by KernelEngine.fork over the kernel's own memory store, with the client carrying the circuit state on the leg.

statelessKernelTransport takes a schema and returns an EventTransport. A closure variable template holds a promise of a KernelEngine, undefined at first. createInProcessTransport receives an async handler and an options object that sets carriesCircuitState to true. In the handler, the nullish assignment template ??= builds the template once: it loads the test kernel and opens a local kernel over the schema with a native memory store. For each request the handler awaits the template and calls fork, which makes a fresh session. A try and finally runs evaluateOnKernel with the engine, the orbital and the request, passing the request's locale, and always calls dispose on the forked engine afterward. Releasing a resource in finally ensures cleanup even when the evaluation throws.

```mermaid
sequenceDiagram
participant Client
participant Transport
participant Template
participant Fork
Client->>Transport: request
Transport->>Template: fork
Template->>Fork: fresh session
Fork->>Client: response then dispose
```

## How the crate uses it
Lines: 22-22

Tests of the stateless topology pass the schema to statelessKernelTransport and use the result as the EventTransport. The transport helpers, the engine type and the local kernel opener are defined in other packages and files.
