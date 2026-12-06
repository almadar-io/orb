## What this file is for
Lines: 1-8

This file adds one method to RuntimeKernel for rule EXEC-DIST-16b: an answer framed for a browser host, where each emit payload value typed SExpr travels as a separate blob instead of inline JSON. It imports the kernel type from the parent module, EventResponse from the effects response module, and frame, BLOB_MARKER and the JSON helpers from orbital_core_base.

## framed_answer
Lines: 9-52

framed_answer is a public method on an impl block of RuntimeKernel. It takes a reference to an EventResponse and returns a Result of a tuple of the head response and a Vec of bytes, with a String as the error.

It clones the response into head and creates an empty list of blobs. It takes a read lock on the trait definitions and loops over a mutable borrow of the emitted events. For each emitted event it finds the source trait name, looks up the trait's emits contract for that event and its payload schema; each step uses let-else with continue so events without a declared contract are left alone. This chain of and_then calls on Option is the way Rust handles a lookup where any step can be missing.

For every payload field whose declared type is the text SExpr and whose value is not null, the value's JSON text is pushed to blobs as bytes, and the value in place is replaced by an object holding the BLOB_MARKER key with the blob index as an integer. The lock is dropped explicitly before the final step, which calls frame with the head's JSON bytes and the blobs and propagates errors with the question mark. The method returns the head and the framed body.

```mermaid
sequenceDiagram
participant C as Caller
participant K as Kernel
participant D as Definitions
C->>K: framed_answer
K->>D: find emit contract
K->>K: swap SExpr for marker
K->>C: head and body
```

## How the crate uses it
Lines: 52-52

Hosts serving a browser call this method on the kernel to answer an event request; decoding the body gives the plain answer exactly, as the doc comment says. Where it is called is defined elsewhere.
