## What this file is for
Lines: 1-22
This file implements the key-value family of effects for the Node host: get, put, delete, scan and batch, over a directory or a memory map. The long header is the contract. Every result is data: a miss is found false and a delete of a miss is existed false. Only a bad request or a storage failure is an error result. The kernel decides grants, not this file.

The header also fixes the on-disk layout, shared with the native Rust host: one JSON file per namespace app, locale and store, with keys sorted by byte order, written through a temporary file, fsync and rename. A batch is one file commit. Writers in other processes are not locked out, but writes within this process are serialised.

## Result and error types
Lines: 23-45
KvErrorKind is a union of six strings. KvResult of T is a discriminated union on the ok field: either ok true with a value, or ok false with an error text and a kind. This is the file's way of returning errors as data instead of throwing across its public boundary. KvNamespace holds app, locale and store. KvBatchOp is another discriminated union on kind, put or delete.

KvFailure extends Error and uses a parameter property, readonly kind, in its constructor. Inside the file, code throws KvFailure, and the public layer converts it into an error result.

## Backends and validation
Lines: 46-104
KvTable is a type alias for a Map from string to JsonValue. KvBackend is an interface with load and commit, and the commit comment promises atomic replacement.

Two regular expressions guard input: one finds lone UTF-16 surrogates, which cannot be valid UTF-8, using lookahead and lookbehind, and one allows only safe path segments. namespaceId builds the key text. checkNamespace walks a const tuple of name and segment pairs and rejects a bad segment, dot or dot-dot. checkString takes unknown and narrows it to a string, which is how the file avoids trusting callers. checkJson recursively rebuilds a value, rejecting non-finite numbers and anything that is not a plain object, and copies objects with defineProperty so a key like the prototype name cannot misbehave.

byteCompare compares the UTF-8 bytes of two strings. serialize sorts keys with it and builds the JSON text by hand, so key order is stable. parseTable parses text, requires a plain object and re-checks each value.

```mermaid
flowchart LR
A[Request] --> B[checkNamespace]
A --> C[checkString]
A --> D[checkJson]
B --> E[Backend]
C --> E
D --> E
```

## The two backends
Lines: 105-163
memoryKvBackend keeps a Map of tables in a closure and copies a table on both load and commit, so callers never share state. isErrno narrows an unknown value with in and a cast to look at the code field.

directoryKvBackend computes the folder and file of a namespace. load reads the file, maps a missing file to an empty table, wraps other read errors as io failures, and wraps parse errors as corrupt-file failures while letting KvFailure pass through. commit writes a temporary file with a random suffix, opens it, writes, calls sync to flush, closes in a finally block, and renames over the real file. On any error it removes the temporary file and throws a KvFailure of kind io. A finally block runs whether the try succeeded or threw.

```mermaid
sequenceDiagram
Host->>Backend: commit table
Backend->>Disk: write temp file
Backend->>Disk: fsync
Backend->>Disk: rename over file
```

## The host
Lines: 164-253
KvHost is an interface of the five operations. createKvHost takes a backend and builds two helpers. serialized is a generic function that chains work per namespace on a map of promise tails, running the next job whether the last succeeded or failed. guard wraps a job in try and catch and converts a thrown KvFailure, or any other error, into an error result.

get validates, loads and returns found or not. put validates the key and value first, then serialises a load, set and commit. delete commits only when the key existed. scan checks the limit is a non-negative integer, filters keys by a byte prefix using subarray and equals, sorts them and applies the limit. batch validates every op, throwing on an unknown kind, then applies all ops to one table and commits once, returning the count.

## How the crate uses it
Lines: 253-253
The package index re-exports this file, so the Node server runtime can build a KvHost with a directory or memory backend. Which effect names call it is defined elsewhere.
