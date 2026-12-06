## What this file is for
Lines: 1-19

This file defines the one identity of a cascade delivery, the tuple of trait, event, from-state, payload and frame that Runtime Spec Clause 5.3 names. The kernel uses it to tell a true cycle (the same delivery arriving again) from progress (a loop whose data keeps changing). The header notes that it is the twin of the TypeScript function dispatchVisitKey in the core package, so both runtimes must agree on which deliveries are repeats.

It lives in the util module of the eval crate. The imports show the two worlds it bridges: serde_json Value for the string-based key, and the kernel's own EvalValue and Shared types for the faster digest path. The xxhash crate supplies the Xxh3 hasher, and LazyLock and Mutex come from a base crate so the same code works with and without std.

## Canonical JSON and the string key
Lines: 20-64

The first half of the file builds a text key. canonical_payload walks a serde_json Value with a match, which is Rust's exhaustive pattern test over an enum. Objects get their keys sorted and rebuilt, arrays are mapped element by element, and numbers go through canonical_number, which turns an integral float within MAX_SAFE_INTEGER into an integer so 1.0 and 1 are one payload.

canonical_json takes any value that implements Serialize, which is a trait bound on a generic parameter written impl Serialize, converts it to a Value and prints the canonical form. dispatch_visit_key then joins trait, event, from, payload and frame with NUL characters. A NUL cannot appear in ordinary names, so a colon in one name can never make two different tuples collide.

```mermaid
flowchart LR
A[dispatch_visit_key] --> B[canonical_json]
B --> C[canonical_payload]
C --> D[canonical_number]
```

## The frame and the DispatchVisits set
Lines: 66-138

VisitFrame is an enum with a lifetime parameter. A frame is either Null, a list of field names paired with borrowed Arc values, or a single value. The lifetime tells the compiler the frame only borrows from the entity, so nothing is copied. VisitFrame::of reads a SharedEntity through its parts method and maps each case.

DispatchVisits is the stateful set. It derives Debug and Default and holds two maps: steps, keyed by the trait, event and from text and holding a set of u128 digests, and fields, which remembers a digest for each field of each trait. Visit is a small value that holds the step text and one digest, computed once. The visit method builds it, seen asks whether it was recorded, and record inserts it and returns true when it is new, the same contract as HashSet::insert. contains and insert are the one-call forms.

Storing only a 128-bit digest instead of the payload and frame means a long loop over a large entity does not keep a copy of every frame it passed.

```mermaid
sequenceDiagram
Step->>DispatchVisits: visit
DispatchVisits-->>Step: Visit
Step->>DispatchVisits: seen
Step->>DispatchVisits: record
```

## Digesting values
Lines: 140-227

visit_digest feeds the payload digest and a tag byte for the frame kind into Xxh3. For Fields it sorts by name and folds in each field through field_digest. That function caches a digest per trait and field name, and it checks Arc::ptr_eq, so a field that a step left unchanged is not hashed again. Keying the cache by trait keeps two traits that share a field name from evicting each other.

payload_digest, digest_len, digest_str, digest_number, digest_integer and digest_float are small helpers that write length-prefixed, tagged bytes. The tags make the encoding injective, so different shapes cannot hash the same bytes. digest_float turns an integral float into an integer, so the digest agrees with the string key on what counts as one number.

## Memoised bytes, arrays and objects
Lines: 229-342

Large values are hashed once per allocation. BYTES_DIGESTS and CONTAINER_DIGESTS are statics built with LazyLock and guarded by a Mutex, which gives lazy one-time initialisation and safe shared access. The maps are keyed by the memory address of the data and hold a Weak handle with the digest.

Weak is the ownership idea that matters here. It does not keep the value alive, and upgrade returns None once the allocation is freed. If a freed address is reused by other data, the check that the upgraded pointer still has that address fails, so a stale digest is never returned. Values are only written through Shared's copy-on-write, which moves a written value to a new allocation, so a held address always names the content that was hashed. The prune functions drop dead entries when the maps grow. A test-only thread_local counter, behind cfg(test), counts how many digests were computed.

```mermaid
flowchart LR
A[digest_value] --> B[bytes_digest]
A --> C[array_digest]
A --> D[object_digest]
C --> E[Weak memo]
```

## digest_value and digest_json
Lines: 344-418

digest_value is a match over every EvalValue variant. Lambdas, sealed values and blobs fall back to their JSON form through digest_json. Wide arrays and objects, with at least CONTAINER_MEMO_MIN entries, use the memoised digests and are marked by a different tag letter than narrow ones. Narrow objects sort their keys and recurse. digest_json repeats the walk for plain serde_json values, so both paths produce the same kind of bytes.

## Tests and how the crate uses this file
Lines: 420-811

The tests module checks the central promise: the fast Visits path and the text key agree on every pair from a corpus of values, including NaN, infinity, negative zero, lambdas and large integers. Other tests cover key order, float and integer equality, the NUL separation, frames that cannot pass as payloads, a Weak-based test that no copy of a frame is held, and the incremental digesting of a grown table.

Elsewhere in the eval crate, the dispatch loop creates a DispatchVisits per dispatch and asks it whether a delivery was already seen. The code that calls it is defined outside this file.
