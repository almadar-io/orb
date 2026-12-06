## What this file is for
Lines: 1-60
This file is a purpose-built embedding store. It keeps one sorted, int8-quantized file per scope, either a package snapshot or a user store, and replaces the older JSON embedding manifests. The module comment gives the binary layout: the magic bytes ORBVEC, a version, the model name, the dimension count, a record count, and then records sorted by key, each a 32-byte key, an f32 scale and one signed byte per dimension. All integers are little-endian. The file is read into memory once and searched by binary search, with no network, no mmap and no extra dependency.

The comment also describes how concurrent writers coordinate through a lock file, and says plain write with no lock is last-rename-wins. The constants MAGIC, FORMAT_VERSION and KEY_LEN follow, and Key is a type alias for a fixed array of 32 bytes. VectorStoreError is a thiserror enum with a variant per failure, each message starting with a stable ORB_VECTOR code: Io, BadMagic, BadVersion, Corrupt, ModelMismatch, DimsMismatch, BadRecord, Locked and BadModel. The format strings read named fields, and one even interpolates the FORMAT_VERSION constant.

## Quantized vectors
Lines: 62-154
Quantized owns its bytes in a Vec, while QuantizedRef borrows them as a slice with a lifetime tick a. The borrowed one is Copy, because it is only a pointer, a length and a scale. Each has a decode method that calls the private decode_parts, and QuantizedRef has to_owned to copy the bytes out.

text_key hashes the model name, a zero byte and the text with sha256, so the same text under another model gets another key. round_sig6 rounds to six significant digits by formatting in scientific notation and parsing back, to match a JavaScript behavior. quantize finds the largest absolute value as the scale, with 1 when all values are zero, then maps each component to an int8 with floor of x plus one half, matching the JavaScript Math.round rule for halves. The cast chain from f64 to i8 to u8 stores two's complement bytes. clamp keeps the value in range before the cast.

cosine_i8 computes cosine similarity on the raw bytes. Scales are positive and cancel in the ratio, so decoding is not needed. It returns zero when either vector has zero length, which avoids dividing by zero.

```mermaid
flowchart LR
A[f32 vector] -->|quantize| B[Quantized]
B -->|decode| C[f32 again]
B --> D[cosine_i8]
```

## The VectorStore struct
Lines: 156-322
VectorStore holds the model name, the dimensions, the whole file buffer, the offset where records start and the record count. Small helpers compute the header length and map an io error into VectorStoreError Io. The empty constructor is what a missing file opens as, and accessors give model, dims, len, is_empty and as_bytes.

The open function matches on fs::read. A NotFound error becomes an empty store through a match guard, which is an extra if condition on a pattern, and any other error is an Io error. from_bytes does the parsing. It uses a closure, u16_at, that reads two bytes with slice get, which returns None instead of panicking when the file is short. Each step turns a None into a Corrupt error with ok_or_else. It checks the magic, the version, the model as utf8, the dims and the count, and rejects an empty model or zero dims. The expected total length is computed with checked_mul and checked_add, which return None on overflow, so a hostile count cannot wrap around. Finally it checks that keys are strictly ascending.

key_at and record_at slice the buffer by index arithmetic. get is a hand-written binary search comparing key slices through cmp and a match on Ordering. iter returns impl Iterator with a plus tick underscore bound, which ties the iterator to the store borrow, and the closure uses move to capture self.

## Building, subsetting and writing
Lines: 324-410
from_records validates the model and dims, checks that every record has the right length, and then sorts by key, using the original index as a tie breaker so that later duplicates win. A loop with last_mut keeps one record per key, with a match guard that overwrites the previous entry when the keys are equal. Then it writes the header and records into a buffer with extend_from_slice and to_le_bytes.

subset keeps only the records whose keys exist, as a new store, for package snapshots, and returns an empty store when the model is empty. write creates the parent folder, picks a temp file name from the process id and a static AtomicU64 counter incremented with fetch_add, writes the buffer, and renames it over the target, so readers never see a partial file. A static inside a function is one shared value for the whole program, and atomics allow safe increments from many threads without a lock.

## Locking and merging writers
Lines: 412-585
lock takes an exclusive lock by creating the file path.lock with create_new, which fails if the file exists. On AlreadyExists it checks whether the lock is stale and breaks it if so. Otherwise it waits with exponential backoff, doubling the sleep up to 100 ms, until the timeout, when it returns the Locked error. insert_many calls insert_many_with with default options. insert_many_with builds the incoming store, takes the lock, re-reads the file under the lock, checks model and dims compatibility, merges all records and writes. The binding named underscore guard keeps the lock alive until the function ends, because a name starting with an underscore still lives to the end of scope, unlike a bare underscore.

LockOptions holds three Durations and has a Default implementation. lock_path appends the lock suffix to an OsString. StoreLock implements Drop to remove the file, which is RAII: cleanup tied to scope exit. lock_is_stale treats a lock as stale if it is older than stale_after or if the pid written in it is gone. pid_alive has two versions chosen by cfg: on unix it runs the kill command with signal zero, and elsewhere it assumes the process is alive. break_lock renames the dead lock aside and removes it.

```mermaid
stateDiagram-v2
[*] --> TryCreate
TryCreate --> Held : create_new succeeds
TryCreate --> CheckStale : already exists
CheckStale --> TryCreate : stale lock broken
CheckStale --> Wait : lock is live
Wait --> TryCreate : backoff sleep
Wait --> Failed : timeout
Held --> [*] : guard dropped
```

## Compatibility and layering
Lines: 587-630
check_compatible returns ModelMismatch or DimsMismatch when two stores differ, because vectors from different models are not comparable. Layered is an ordered list of stores where the first hit wins, package snapshots first and the user store last. Its constructor drops model-less empty stores and checks every other store against the first. get uses find_map over the list, which returns the first Some result.

The rest of the runtime uses these types to look up cached embeddings by text_key before asking an embedding model. Who calls Layered and which files hold the stores is defined elsewhere. The sidecar store in the same folder is a separate cache for downloaded files.

```mermaid
classDiagram
Layered --> VectorStore : stores
VectorStore --> Quantized : records
VectorStore --> StoreLock : lock
VectorStore --> VectorStoreError : fails with
```
