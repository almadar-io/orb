## What this file is for
Lines: 1-35
This is the root of the credential_store module: an encrypted credential store. Each credential is one AES-256-GCM row, identified by a credential name and an optional principal, kept through a row port. The master key lives alone in an environment variable. A stored value shadows its environment counterpart, and a row that cannot be read is a failure, never an absence. Everything compiles on wasm32 except the file medium.

The imports bring in the AES-GCM cipher and its in-place encrypt traits, Sha256, serde_json types, a Mutex and atomics. Public constants name the entity type the rows persist under, the master key variable, the previous-key variable for rotation, and the default credentials file path, the file ones gated by cfg not wasm32. A private constant marks the retired row kind derived.

## The row port and its in-memory kinds
Lines: 36-154
CredentialRows is a trait with Send and Sync bounds and four methods over whole JSON rows: list, create, update and delete. Swapping the implementation changes where rows live without touching the crypto. MemoryCredentialRows keeps rows in a Mutex of Vec plus an AtomicU64 counter for ids; its update merges, and delete returns whether it removed a row, using retain and comparing lengths.

RecordedCredentialRows wraps a memory store and records every change as a JSON write entry in order. A host whose medium is asynchronous loads rows, runs the store, then applies take_writes, which uses std::mem::take to move the vector out and leave an empty one. The helpers with_id and merged build rows by cloning the object map.

```mermaid
classDiagram
CredentialRows <|-- MemoryCredentialRows
CredentialRows <|-- RecordedCredentialRows
CredentialRows <|-- FileCredentialRows
CredentialRows <|-- StoreCredentialRows
```

## File and store backed rows
Lines: 156-327
FileCredentialRows keeps a JSON array in a file, written atomically: write a temporary file, then rename it over the target. A missing file means no rows, while an unreadable one, a non-array, or a row without an id is an error. from_env reads the file-path variable or defaults under the current directory. The load method matches on the read result and on the error kind, returning errors as formatted strings. write_private opens the file with mode 0600 on unix through a cfg attribute on a statement, so only the owner can read it.

StoreCredentialRows is a tuple struct over an Arc of a dyn PersistenceHandler trait object, converting between serde_json values and the base crate's Value. It checks existence with find before update and delete. chrono_free_now_ms wraps the base crate clock.

## Keys and encoding helpers
Lines: 329-391
Key holds 32 bytes and implements Drop to zeroize them, so the secret is wiped from memory when the value goes out of scope. Key::parse accepts exactly 64 hex digits, using unhex and try_into to turn a Vec into a fixed array, returning Option. id hashes the key with Sha256 and takes 16 hex characters as a key id. is_master_key, hex and unhex are small encoders; unhex collects an iterator of Options into one Option. storage_key builds the JSON array of principal and name, the identity of a row. last4 works over UTF-16 units, and masked_tail shows the last four characters only from eight characters up.

## The in-memory model
Lines: 393-486
RowBody holds what one row seals: borrowed plaintext with a lifetime, a kind, the tail, the value and an optional OAuth record. CredentialEntry is the masked view safe to show. Stored is the warmed entry holding id, entry, value, label and oauth, with a Drop that zeroizes secrets and a Debug impl that omits them.

Three type aliases name boxed closure types: IvSource, ClockMillis and UnstoredSource, all Send and Sync. EncryptedCredentialStore holds an Arc of dyn CredentialRows, optional master and previous keys, the iv source and clock as boxed closures, a Mutex of State, a map of per-name flight locks, and a OnceLock holding a late-set source for unstored names. Injecting the iv and clock makes tests deterministic. os_iv fills 12 bytes from getrandom and text_of reads a nonempty string field.

## Construction, seal and open
Lines: 485-621
new and with_iv take rows and optional hex keys, parsing each with and_then. answer_unstored_from sets the OnceLock once, and grant_input reads the store, then that source. from_env reads the two key variables and errors in production when the key is absent. enabled reports whether a master key exists.

seal encrypts with Aes256Gcm in place and detached: it copies the plaintext into a buffer, passes an associated data string derived from the storage key when a principal exists, so a row cannot be moved to another principal, and returns hex ciphertext, iv, tag and key id, then zeroizes the buffer. open_with reverses it with length checks on iv and tag. open chooses candidate keys by the stamped key id, the current then the previous, and find_map returns the first success, so a row no key opens is None, never a wrong value. sealed_of and identity_of read fields with the question mark operator.

```mermaid
flowchart LR
A[plaintext] -->|seal| B[Sealed hex]
B -->|open| C[plaintext]
D[master key] --> B
E[previous key] --> C
```

## Warming and reading
Lines: 637-801
scan walks all rows and returns the readable ones plus a list of unreadable row labels. It rejects rows of the retired derived kind, rows with a missing identity or sealed part, rows no key opens, and oauth rows whose record does not parse. let else with continue keeps the loop flat. warm clears state, scans, and fails naming the row ids if any are unreadable, leaving the store unwarmed. resolve, label, snapshot_env, entries and listed_rows read the warmed map; entries and listed rows are sorted with sort_by and then_with. Credentials are only shown as masked tails.

## Writing, removing and rotating
Lines: 803-985
set and set_labeled validate the principal and label, build a RowBody and call store_row. store_row ensures warm, seals, builds a JSON data map, then under the state lock updates the existing row, or when the kind changes creates the new row before deleting the old one, or creates a new row. The warmed entry is then replaced. remove deletes the row and the entry. rotate refuses unless a master key exists, checks that no row is unreadable before touching any, then for each row either counts it as already current, stamps a missing key id, or reseals under the current key and updates; it re-warms at the end. listing returns the StoreListing for the kernel ask.

```mermaid
sequenceDiagram
participant C as Caller
participant S as Store
participant R as Rows
C->>S: set value
S->>S: seal
S->>R: create or update
R-->>S: id
S-->>C: CredentialEntry
```

## Submodules and use
Lines: 987-991
The file ends by declaring the private oauth module and re-exporting its transport and exchange types, then the test module under cfg test. Credentials in the credentials file wraps this store, and the host crates use CredentialRows to supply a medium; those callers are defined elsewhere.
