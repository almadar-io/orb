## What this file is for
Lines: 1-16
This file collects the decoders for what the kernel hands back as JSON text. The header says they are the generated decoders of the core kernel-wire module, which throw naming the failing path. The file imports many decode functions, plus types from the core package and from the local wire file. It also re-exports decodeIoRequestWire under the name decodeRequest, using an export statement with braces and as.

## Simple decoders
Lines: 18-42
decodeProgress, decodeResponse, decodeAnswer and decodeResolveProgress each take JSON text, parse it with JSON.parse and pass the result to a generated decoder that checks the shape and returns a typed value. The pattern keeps parsing and checking separate from the rest of the host, so no value of unknown shape reaches the engine.

decodeHeldCompletion and decodeNext handle answers that may be null. They parse into a value typed JsonValue, then return null for null or the decoded value otherwise. The return types are unions with null, so callers must handle the empty case.

```mermaid
sequenceDiagram
Engine->>decodeResponse: JSON text
decodeResponse->>Generated decoder: parsed value
Generated decoder->>Engine: EventResponse
```

## Due ticks
Lines: 44-53
decodeDueTicks parses the kernel's answer for one pass of the tick clock. It rejects anything that is not a plain object, then loops over its entries. Each value must be an array, and each element goes through decodeFiredTick with map. The result is a FiredByOrbital record from orbital name to fired ticks. The error messages start with tickPass so a failure names where it came from.

```mermaid
flowchart LR
A[JSON text] --> B[JSON.parse]
B --> C[generated decoder]
C --> D[typed value]
```

## How the crate uses it
Lines: 53-53
The kernel engine file imports decodeAnswer, decodeDueTicks, decodeHeldCompletion, decodeNext, decodeProgress, decodeResolveProgress and decodeResponse to read every answer from the wasm kernel. The package index re-exports this file.
