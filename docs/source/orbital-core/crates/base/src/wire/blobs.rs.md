## What this file is for
Lines: 1-60
This file implements blobs, the values whose bytes only the host holds (the header cites EXEC-DIST-16b). A browser-bound answer carries each emit payload value of a certain type as an object with a dollar-blob key and a number, and the actual bytes follow the JSON head in a length-framed body. The browser host keeps the bytes, and the kernel holds only a handle. The file sits in the wire module of the base crate.

BLOB_MARKER is the key of a blob leaf and FRAMED_MEDIA_TYPE is the media type of a framed body, whose layout is a u32 little-endian head length, the JSON head, then for each blob a u32 length and its bytes. Blob is a struct with a private id and a public reader. It derives PartialEq and Eq, though value.rs compares blobs by id.

Blobs is the kernel's table of handles from a host. It holds a BTreeMap from id to Weak<Blob> and a list of released ids. A Weak reference does not keep the blob alive, so the table can learn when the kernel has dropped its last Arc. take_released finds entries whose strong_count is zero, moves them to released, and returns the list with core::mem::take, so the host can drop the bytes. held counts the live ones.

```mermaid
flowchart LR
A[Blobs] --> B[Weak Blob]
C[Arc Blob] --> B
D[take_released] --> A
```

## Reading an answer with blobs
Lines: 61-112
ReadScope holds the handles handed with an answer as a map from id to an optional Arc, and the blobs the kernel already holds as Weak references. A kernel_local static, SCOPE, holds an optional scope in a RefCell, so one thread's read is invisible to others. kernel_local is the macro from sync.rs.

read_with takes the Blobs table, the ids handed and a closure that does the parse. It builds a scope, installs it with replace so nested reads restore the outer scope afterwards, runs the closure, takes the scope back and processes it: a handle that the answer named is saved as a Weak in the table, and a handed id that the answer never named is pushed to released at once. The closure type is impl FnOnce() -> R, so it can move values and return any type.

reading tells whether a read is under way, and value.rs checks it when it sees a blob marker. handle returns the Arc for an id: one per handed id, created on first use with get_or_insert_with, or the one the kernel already holds, upgraded from its Weak, and any other id is refused with an error message. This is how a host echoing state it was handed reads as the same handle.

## Reading blob JSON text
Lines: 113-173
blob_json reads a blob's JSON text back as a plain value, expanding definition references. A $def marker object with only an id refers to a value defined elsewhere in the text, and one with a value field defines it, a way to share repeated subtrees. The function defines three nested functions inside itself, which keeps them private to it. def_of recognizes a definition object, collect gathers every definition, rejecting duplicates and using try_for_each to stop on the first error, and expand rebuilds the tree, using a map of finished values and a stack of open ids to detect a definition that holds itself. Errors are plain strings throughout.

## Framing
Lines: 174-220
frame builds a framed body from a head and a list of blobs. A local closure converts a length to four little-endian bytes with u32::try_from and to_le_bytes, failing if a part is over 4 GiB. It allocates the exact capacity first with Vec::with_capacity and a sum over the parts, then appends each length and part.

unframe does the reverse. It borrows from the body and returns the head slice and a vector of blob slices without copying. A closure named take captures rest mutably, so each call advances through the buffer. It uses split_first_chunk::<4> to read a length, a const generic that returns a fixed-size array reference, checks enough bytes remain, and splits with split_at. A body with no head, a length cut short, or a part cut short is an error.

## Tests and how the crate uses this
Lines: 221-325
The tests check that a framed body splits into its head and parts, including an empty part and non-ASCII bytes, and that a cut body is refused. They check that a handed marker reads as a Value::Blob handle and writes back as its marker, that an id never handed is refused, and that a marker read with nothing handed is an ordinary record. A marker with extra keys is refused while blobs are handed. Release is tested with the Arc ptr_eq check that one handle exists per id, that a handed id never named is released at once, and that a blob is released only when the last handle is dropped.

value.rs relies on this module: its Value::Blob variant holds an Arc<Blob>, its serializer writes the marker, and its visitor calls reading and handle. Hosts call read_with, frame and unframe at the wire boundary, in code defined elsewhere.
