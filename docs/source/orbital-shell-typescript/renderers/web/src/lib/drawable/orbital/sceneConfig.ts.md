## What this file is for
Lines: 1-20
This file turns pattern props into the plain JSON configuration that orbital-canvas reads, and turns the click payloads that scenes deliver back into typed values. It imports Camera, EventPayload and GpuBuffer types from core.

cameraConfig takes an optional Camera and returns undefined when there is none. Otherwise it returns a copy with the pos and target objects copied by spread, using the short-circuit form of the logical and operator to keep them undefined when absent. gpuBufferConfig does the same for a buffer. Copying gives plain objects, with no shared references to the pattern's props.

## Click payload types
Lines: 21-33
ShapeClickPayload is an interface with an optional id and type and a required index, for a learning shape click. NodeClickPayload has a required id, an optional label and an index, for a graph node click.

## Reading delivered payloads
Lines: 34-56
payloadArg is a private function that reads the payload field of an EventPayload and returns it only when it is a non-null, non-array object; typeof null is object in JavaScript, so the null check matters. shapeClickPayload requires a numeric index and builds the result with conditional spreads so id and type appear only when they are strings. nodeClickPayload requires a string id and a numeric index and adds the label when it is a string. Each returns null on a malformed payload, a safe parse in place of a throw.

```mermaid
flowchart LR
A[EventPayload] --> B[payloadArg]
B --> C[shapeClickPayload]
B --> D[nodeClickPayload]
```

The orbital pattern components in this folder, defined elsewhere, call these functions when they wire scenes to the web callbacks.
