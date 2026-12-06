## What this file is for
Lines: 1-25
This file handles binary parts and shared parts of the kernel's wire answers in the TypeScript shell. The header, citing rule EXEC-DIST-16b, says a browser-bound server answer carries each SExpr-typed emit payload value as an object with a dollar blob key, with its bytes after the JSON head in a length-framed body. The host keeps the bytes and gives the kernel only the marker, renamed to an id of this table.

BLOB_MARKER and FRAMED_MEDIA_TYPE are exported string constants. BlobMarker is an interface with a computed property key, readonly and typed number, built from the constant. isBlobMarker is a type guard: its return type says value is BlobMarker, so a true result narrows the type. It checks the value is a non-null, non-array object with exactly one key, the marker, holding a number, using Reflect.get to read it.

## Framed bodies
Lines: 26-42
unframe takes a Uint8Array and returns its head and a list of blob views. It makes a DataView over the same buffer, honouring byteOffset, and walks the body: a four-byte little-endian length, then that many bytes. It throws on a truncated length or part. Each part is a subarray, a view that shares memory instead of copying. The first part is the head and the rest are blobs, taken with array destructuring and a rest element.

## The blob table
Lines: 44-93
BlobTable keeps a private Map from number to bytes and a counter. readFramed is generic in T: it unframes the body, stores each blob under a new id, and parses the head with JSON.parse and a reviver function, a callback run on every value. The reviver turns each marker that carries a position in the body into a marker carrying the table id, and throws if the body lacks that blob. It returns the answer and the ids handed out.

bytes returns the stored bytes or throws if the id was never handed or was released. json reads a blob as JSON through readDefsJson, with a generic default of JsonValue. release takes JSON text of ids, parses it and deletes each. A single shared table named blobs is exported for the page.

```mermaid
flowchart LR
A[unframe] --> B[readFramed]
B --> C[BlobTable]
C --> D[bytes]
C --> E[release]
```

## Remembering what came with an answer
Lines: 95-106
handedWith is a WeakMap from an answer object to the ids handed with it. A WeakMap holds its keys weakly, so an entry disappears when the answer is garbage collected. markHanded records ids when there are any, and handedJson gives them back as JSON text for the kernel's fold, or undefined.

## Shared definitions in JSON
Lines: 108-179
The DEF_MARKER constant is the dollar def key. A part written once as an object with the marker and a value, and afterwards as the marker alone, is one shared object wherever it is named. defOf reads such a node, accepting an object with one key or two keys including value. expandDefs does it in two passes: collect finds every definition and throws if one is defined twice; resolve replaces every reference by the one object, caching finished ones in done, and tracking open ids so a definition that holds itself throws. readDefsJson parses text and only runs expandDefs when the text contains the marker.

## Writing shared definitions
Lines: 181-231
writeDefsJson is the reverse. It counts the lists and records that appear more than once as the same object, with two Sets, skipping empty ones. If none repeat it returns JSON.stringify text, falling back to null when stringify gives undefined. Otherwise the inner write function assigns each repeated node an id on first sight and writes a reference afterwards. It drops function, symbol and undefined members as JSON would, writing null inside arrays. Helpers isComposite, isWritten and isEmpty support it.

```mermaid
sequenceDiagram
Writer->>writeDefsJson: value
writeDefsJson->>writeDefsJson: count repeats
writeDefsJson->>Reader: text with def marks
Reader->>readDefsJson: text
readDefsJson->>Reader: shared objects
```

The wire transport hands framed answers into the shared blobs table and the kernel client releases ids; a guest view reads the bytes. Those callers are defined in other files of the kernel folder.
