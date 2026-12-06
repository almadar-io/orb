## What this file is for
Lines: 1-56
This file is the identity model: kind-prefixed node ids and the workspace name ledger. The header calls it a Rust mirror of a TypeScript file in the core package, with the same wire form: camelCase keys and ids as plain strings. Ids are the durable keys of the schema graph, while names are display labels. The header adds that minting is done elsewhere in the lowerer, though this file also holds minting helpers further down. Its first part classifies and round-trips ids.

IdKind is a Copy enum with eight variants: Orbital, Entity, Trait, Event, Page, Service, Theme and Palette, serialized in lowercase. The impl block has an associated array ALL and a prefix method that matches each variant to a short text such as orb_ or ent_. The match is exhaustive, and the comment says the table must stay in step with the TypeScript one.

## Classifying ids and the ledger
Lines: 57-140
id_kind_of finds the kind whose prefix the text starts with, and requires the text to be longer than the prefix so a bare prefix is rejected. It uses into_iter on the constant array and find. is_id_of_kind compares the result with Some of the wanted kind.

LedgerOwner is an enum of Std, Io and Workspace. LedgerEntry is a struct with the id, the kind, the baked name, the current name, the list of renames, the owner and an optional parent. Serde rename attributes map baked_name to bakedName and cur_name to curName. The comment says for events a row exists per trait and declared event, with the trait id in parent. RenameRecord holds the old name, the new name and a time text.

IdentityLedger has a schema version and a BTreeMap of entries keyed by id. The comment says the ordered map keeps a serialized ledger byte identical across runs. resolve_name looks for an entry with an exact current name in a kind, with values and find. cur_name looks up by id with get. rename takes &mut self, and if the id exists it pushes a record and updates the current name. An unknown id does nothing, as the comment says.

```mermaid
classDiagram
IdentityLedger --> LedgerEntry : entries
LedgerEntry --> IdKind : kind
LedgerEntry --> LedgerOwner : owner
LedgerEntry --> RenameRecord : renames
```

## Minting ids
Lines: 141-266
The comments explain the id format: a prefix followed by a 26-character body in Crockford base32, which is ten characters from a 48-bit millisecond timestamp and sixteen from 80 bits of randomness. The default entropy source is not cryptographic, since ids need uniqueness and not secrecy, and the file avoids a random number crate that does not build for wasm.

CROCKFORD is a byte array of the alphabet. push_base32 turns the low bits of a u128 into base32 characters by filling a buffer from the end, taking five bits at a time with a mask and a shift, and appends it as text. splitmix64 and fnv1a64 are small mixing and hashing functions that use wrapping_add and wrapping_mul, which wrap on overflow instead of panicking.

mint_id takes a kind and a closure that supplies random bytes, typed as &mut impl FnMut(usize) -> Vec<u8>. It masks the timestamp to 48 bits, folds ten random bytes into a u128, and builds the id string. process_seed returns a per-process seed held in a static OnceLock, filled the first time from the hasher of RandomState, the process id and the clock. A second version for builds without std reads a seed that the host installs once at boot, and panics with a message if none was installed. std_entropy returns a closure that takes a counter from a static AtomicU64 and calls seeded_entropy, which mixes the seed, the clock and the counter through splitmix64 to produce bytes.

```mermaid
flowchart LR
A[std entropy] --> B[seeded entropy]
C[process seed] --> A
B --> D[mint id]
D --> E[push base32]
```

## Derived ids
Lines: 267-313
derive_id makes a child id from a parent id and a discriminator with no entropy and no clock. The same pair always gives the same id, so lowering again does not change ids. It finds the parent's kind, defaulting to Trait, builds a byte buffer with a separator byte between the parts, and calls hashed_id. derive_node_id does the same for a declaration node from the kind, a scope, a baked name, an optional parent and an ordinal, so a source with no prior ledger can be lowered reproducibly.

hashed_id hashes the bytes with two different FNV offsets and splitmix64, takes 50 bits and 80 bits from the results, and builds the id with the same base32 helper. The first digits have 50 bits instead of 48, since every ten characters of base32 holds 50 bits.

## Tests and how the crate uses the file
Lines: 314-537
The tests check the minted id's shape and kind, that two ids from the same stateful entropy differ, and that every process gets its own seed. The last one runs the test binary eight times as child processes, with an ignored test that prints the seed, and checks that all eight seeds differ. Other tests check seeded entropy for distinct seeds, determinism with the same inputs, derive_id properties, prefix classification, a ledger round trip from the TypeScript wire shape and the rename behaviour.

The rest of the crate uses these types and functions for ids and ledgers. The lowerer that mints ids is defined elsewhere, as the header says.
