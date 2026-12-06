## What this file is for
Lines: 1-28
This file defines Credentials, the native host's implementation of SecretSource. It resolves a credential by name: the tenant credential store first, then the host environment, mirroring how configureFromStore layers env and store in the JavaScript runtime. The crate root compiles it only with std and not on wasm32.

It imports HashMap, Arc and Mutex, and time types Duration and Instant for expiry. UserSlots is a private struct holding two maps keyed by a name and principal pair: derived secrets that carry an expiry Instant, and durable secrets that stay until forgotten. Constants name the source env var, a list of host setting variable names that always read from the environment, a poisoned-lock message and the service label kernel for persisted rows.

## The Credentials struct
Lines: 29-101
Credentials derives Clone and Default. Its fields are the env map, a preloaded store map, minted tokens inside Arc of Mutex, user slots inside Arc of Mutex, an optional Arc of EncryptedCredentialStore, an optional Arc of a dyn CredentialTransport trait object, and a store_source flag. Arc makes clones share the same cache, while the Mutex gives interior mutability behind shared references. The trait object holds any transport implementation chosen at runtime.

A manual Debug impl prints only counts and uses finish_non_exhaustive, so values never leak into logs. from_env reads the source variable and sets store_source when it equals store. with_encrypted_store takes self by value, warms the store, and unless store_source is set, hands the store a boxed closure that answers unstored names from the env. The builder methods with_grant_transport and with_store return Self, a chaining style, and with_store resets the caches. get looks in store then env with or_else and treats an empty value as absent, so an empty store entry revokes the env value.

```mermaid
flowchart LR
A[from_env] --> B[with_encrypted_store]
B --> C[with_grant_transport]
C --> D[Credentials]
```

## Tests
Lines: 103-346
The test module checks the layered behavior: the encrypted store shadows the env, store source mode hides env values and does not resurrect them after a removal, host settings still read the env, a JSON vector shared with the JS host is replayed, store wins over env, derived tokens expire, user credentials are isolated per principal and never fall back to the app value, persisted credentials survive a restart through ciphertext rows, Debug never exposes values, and clones share the token cache. Test helper functions map and encrypted build fixtures. Tests access private fields, since a child module sees its parent's privates.

## The SecretSource implementation
Lines: 348-532
A private fresh method asks the encrypted store to resolve a credential, mapping the failure to a message through map_err. The trait impl follows. secret first checks the minted cache inside a block so the lock drops early, then the store, then in store source mode the preloaded store only for non-host-setting names, else get. store_secret with a ttl of zero removes, otherwise it computes expiry with checked_add, which avoids overflow and turns None into an error through ok_or.

secret_of and store_secret_of use per-principal slots; durable values are kept in memory only when no encrypted store is enabled. persist_secret_of writes to the store under the service kernel when it is enabled, else to the in-memory durable map and refuses app-wide values. forget_of removes from the store and caches. connect_of needs both a store and a transport as a tuple match. The credential_store methods forward to the store or return the NO_STORE error.

```mermaid
sequenceDiagram
participant K as Kernel
participant C as Credentials
participant S as EncryptedStore
K->>C: secret name
C->>C: minted cache
C->>S: resolve_fresh
S-->>C: value or none
C-->>K: Result
```

## Constructors from the environment
Lines: 534-561
credentials_from_env builds Credentials from the process env and logs a tracing error if the store cannot open. credentials_with_rows takes a base Credentials and optional rows, returns the base unchanged when the master key variable is not set, otherwise opens the encrypted store over the given or file rows and layers it. It returns a tuple of credentials and an optional error, so a host can refuse or warn. The rest of the crate and the hosts call these when starting a native kernel; the callers are defined elsewhere.
