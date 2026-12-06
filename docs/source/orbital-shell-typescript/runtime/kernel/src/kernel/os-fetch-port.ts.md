## What this file is for
Lines: 1-16
This file builds the os port of a browser host. The header says os/fetch performs one fetch and answers its status, response headers and body bytes raw; the method, the URL and the egress check belong to the kernel. With stream true the answer comes as soon as the head arrives, with an empty body and a handle; os/recv reads the next bytes and os/close releases the handle. Every other os operation is refused as unsupported, and gpu operations answer unsupported because the GPU answers inside the kernel.

It imports types from core and the OsHostPort type from the sibling os-port file, and the base64Standard function from secret-ports. A local isRecord type guard checks for plain objects.

## Small helpers
Lines: 18-48
fail and failed build error answers of the Settled type, an object with an error field holding a kind and a message prefixed with the operation. bytesOf decodes base64 text with atob into a Uint8Array. headersOf builds a Headers object from a list of name and value records, returning a string message instead when the shape is wrong, which makes the return type a union of Headers and string.

OpenBody holds the reader, an AbortController and the bytes held back. isGpuOp, noGpu and fetchOnly classify and refuse operations.

```mermaid
flowchart LR
A[fail] --> D[createFetchOsHost]
B[headersOf] --> D
C[bytesOf] --> D
```

## The factory and its state
Lines: 50-58
createFetchOsHost takes a fetch function and returns an OsHostPort. The function body is a closure: a Set of pending controllers, a Map of open bodies by handle and a counter live in it and are shared by its inner functions. openOf finds an open body for a handle or answers a closed error.

## Streaming reads and release
Lines: 60-87
receive checks the count is a positive integer. If no bytes are held it awaits reader.read, returning end of file when done. It hands out at most count bytes as base64 and keeps the rest, using subarray views. A thrown error becomes an io failure. release removes the body, aborts its controller, and cancels the reader, swallowing cancel errors with catch.

## The answer method
Lines: 89-130
answer routes by operation. For os/fetch it validates the method, URL, request record, headers, body, timeout and stream flag one by one, each failing with an invalid kind. It makes an AbortController and, with a timeout, a timer that aborts it. It performs the fetch with a body decoded from base64, collects response headers with forEach, and for streaming stores the reader under a new handle, setting kept so the controller stays pending. Otherwise it reads the whole body as an array buffer.

A catch distinguishes a timeout, when the signal aborted, from an io error. A finally block clears the timer and drops the controller unless it was kept.

```mermaid
sequenceDiagram
Kernel->>OsHostPort: answer os/fetch
OsHostPort->>fetch: request
fetch->>OsHostPort: response head
OsHostPort->>Kernel: status headers handle
Kernel->>OsHostPort: os/recv handle
OsHostPort->>Kernel: data eof
```

## Closing and use
Lines: 131-138
close aborts every pending controller, clears the set, cancels every open reader with void to mark the promise as intentionally unawaited, and clears the map. The kernel host in this folder uses the port created here when a browser answers os asks. It is defined as an OsHostPort in os-port.
