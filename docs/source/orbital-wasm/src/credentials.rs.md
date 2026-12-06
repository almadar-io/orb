## What this file is for
Lines: 1-38
This module is the credential vault for JavaScript hosts. It wraps the EncryptedCredentialStore of the orbital-core crate. The store is synchronous but a host's storage medium is not, so the vault keeps in memory the rows the host last listed and records every change as a write. The host lists its rows, calls load, runs an operation, then applies the writes returned by take_writes to its own storage in order. The host supplies the master key, the initialization vectors come from the kernel, and every rule belongs to the store.

The imports bring types from the core credential admin and runtime store modules, serde_json helpers, a HashMap, an atomic bool, Arc and Mutex. PERSISTED_SERVICE is a constant string naming the service label that a kernel-persisted credential carries.

VaultApi has four fields: the store, an Arc of RecordedCredentialRows shared with the store, an AtomicBool recording whether rows were loaded, and a Mutex holding the exchange tickets. Arc is a thread-safe shared pointer, and Mutex guards data for one writer at a time. The private struct Tickets derives Default and holds a counter and a HashMap from handle number to the core ExchangeTicket, so a real ticket never leaves the vault and the host only sees opaque numbers. The helper out is generic over a type that implements Serialize, and turns a value into JSON that JavaScript can read, through a core function.

## Construction and loading
Lines: 39-97
new takes optional master and previous keys as string slices. It loops over a small array of pairs and refuses a key that is not 64 hex digits, using is_some_and. The error text names which key but never echoes it. It builds the shared rows and the store, and returns an Ok with the struct. A vault with no key is valid and reads and writes nothing, which enabled reports.

load parses a JSON array of rows, replaces the rows, sets the loaded flag with sequentially consistent ordering and then warms the store, which decrypts the rows. A row that cannot be read fails the load with the row ids. The private helpers loaded and ready return Result with unit, so the question mark operator can stop an operation early: ready checks that rows were loaded and that the warm succeeded. resolve and label call ready first and then read the store.

```mermaid
stateDiagram-v2
[*] --> Created
Created --> Loaded : load rows
Loaded --> Ready : warm succeeds
Loaded --> Created : load fails
```

## Reading and writing credentials
Lines: 98-195
snapshot_env returns the app-wide values as a JSON object. entries builds masked entries with the service, env var, last four characters, update time and an optional principal, using a map over the store's entries and a local JSON Map. listing returns names and never values. set upserts a credential through the store's labeled setter and returns the masked entry. replace finds an existing entry by name with find and ok_or_else, so an absent one is an error naming it, and then calls set with the same service. persist calls set under the kernel service. remove reports whether a row existed. rotate re-encrypts every row under the new key after a loaded check.

## Exchanges
Lines: 196-298
exchange_json destructures a PendingExchange into its fields, locks the ticket table, maps a poisoned lock to a string error, increments the counter, stores the ticket under the new handle and returns JSON with the request details and the handle. settled is a generic function that turns a Result into an ok or error JSON object. unready returns an optional failure when the vault is not ready.

connect_begin parses a grant from its wire JSON, converts it with From, asks the store to begin and returns the request to send, and nothing is saved until the finish. refresh_begin returns either a resolved value or an exchange. connect_finish removes the ticket from the table, so it is consumed and an unknown or used one is refused through a let else statement that returns early. connect_abandon drops a ticket after a transport failure. take_writes returns the ordered list of create, update and delete writes for the host.

## Tests
Lines: 299-600
The test module starts with a key helper and a Medium struct that plays the host's storage: apply replays writes in order with a match on the write kind. The tests cover a ticket refused when unknown or reused, a connect that persists only at finish, a credential that a later vault can read after the host applied the writes while the storage holds only ciphertext and the label in the clear, replace and persist behavior, a rotation to a new key and then retirement of the old one, a corrupt row failing the load and every operation after it, a vault that never loaded or that was given a bad key, and a retired row kind that fails the load by name. The crate root, defined elsewhere, exposes this type to JavaScript.
