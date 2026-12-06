## What this file is for
Lines: 1-17
This file runs one program on the kernel engine, on Node, and reads what the program emits. The header says the program's own atoms do the work, and this host only answers the secret, random and credential asks. An os ask is answered by the native add-on when the engine is native, and is unsupported on wasm.

The imports are child process spawn, path helpers, a long list of types from core, and from shell-runtime the KernelEngine, the memory persistence adapter, createSecretPorts, InFlightCalls and port types. It also imports local siblings: host-ports, os-native, token-post and kernel-loader.

## Options, results and the kernel directory
Lines: 18-48
KernelProgramOptions is an interface with an optional engine field typed as the string union wasm or native, optional native add-on and kernel directory paths, a required languageFrom, optional secret port overrides typed with Pick of SecretPortsOptions, and an optional seed record of rows by entity name. A string literal union is an enum-like type with no runtime cost.

ProgramRun is the result: a success flag, the ordered list of emitted events, a list of TransitionRejection values and an optional error. The private function resolveKernelDir prefers the environment variable ALMADAR_KERNEL_DIR and otherwise resolves the kernel package from a require rooted in the given folder, going up two directories from the resolved entry.

## Reading emits and resolving a program
Lines: 49-78
emitPayload is generic over T. It finds the first emit with the given event name and passes its payload, or an empty object, to a reader function that turns the payload into a T, returning undefined when nothing was emitted. Passing the reader as a closure keeps the function free of any payload shape.

resolveProgramFile runs the orb resolve command as a child process. It wraps the process in a new Promise whose done and fail callbacks are called from event handlers. Output chunks are collected into Buffer arrays, a spawn error fails the promise, and on close a non-zero code fails with the stderr text. Otherwise it slices the stdout from the first opening brace and parses it with readDefsJson from shell-runtime.

## The KernelProgram class
Lines: 79-121
KernelProgram has a private constructor with parameter properties, so the five fields are declared and assigned in the signature. A private constructor forces callers through the static async open.

open chooses between the native add-on and the wasm module. It loads the native one when engine is native, otherwise resolves the kernel directory and loads the wasm one, and installs the Node host ports. A requireEngine closure throws if an ask arrives before the engine exists, which solves the circular need: the ports need the engine, and the engine needs the ports. It builds the token post with the engine's egress rule and the kernel's address check, builds the secret ports, and creates the in-memory persistence, seeding it by upserting each row.

The ports object is a KernelHostPorts value. Its service call returns null, its program effect does nothing, its service ports reject any input dispatch with an error, and it carries the secret ports. If the kernel has an OsHost, the os port is attached. KernelEngine.open then builds the engine.

```mermaid
flowchart LR
A[Schema] --> B[KernelProgram open]
C[Kernel module] --> B
D[Secret ports] --> B
E[Memory store] --> B
B --> F[KernelEngine]
```

## Running events
Lines: 122-163
dispatch sends an event to an orbital through engine.evaluate, building the request with conditional spreads for the optional target trait and user, and returns a ProgramRun with success, the emitted events, the rejections defaulted to an empty array, and the error when present. tick does the same for a named tick, using tickEventKey from core and a runTick request.

deliverInbound hands a hook request to dispatchInbound, with a function that evaluates requests and one that reads a credential from the secret store. rows lists the persistence rows for an entity. close releases the os port, using optional chaining, and disposes the engine.

```mermaid
sequenceDiagram
Host->>KernelProgram: dispatch event
KernelProgram->>Engine: evaluate
Engine->>KernelProgram: response
KernelProgram->>Host: ProgramRun
```

## How the crate uses it
Lines: 163-163
The kernel workspace host opens a KernelProgram for std-workspace and reads emits through emitPayload. The package index re-exports this file, and the server runtime shares the same engine types, defined in shell-runtime.
