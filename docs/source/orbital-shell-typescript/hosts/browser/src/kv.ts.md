## What this file is for
Lines: 1-58
This file is the kv port of a browser kernel host. It answers kv/get, kv/put, kv/delete, kv/scan and kv/batch over IndexedDB, with no Node builtin. The header says the grant check is the Rust OsGrants kv requirement, passed in as an allows function, and this file only maps a verified request. There is one IndexedDB database per app and locale, named kv:app:locale, one object store per kv store, and out-of-line string keys.

KvOp is a union of five operation names and KvMode is read or write. KvRequirement is the JSON of the Rust requirement. KvBatchOp is a union of a put and a delete, each with a kind literal, so a switch on kind narrows. KvHostPort is the interface the host exposes: answer, optional defer and cancel, and close. Settled of a value and OsError, imported from the kernel wire types, is a result object with ok or error. KvWebOptions has the app, a locale that is a string or a getter, an optional IDBFactory, an optional allows function and an optional timeout.

kvNamespace and kvDatabaseName build the names. KvFailure is a class extending Error that carries a closed kind. fail builds an error result.

```mermaid
classDiagram
KvHostPort <|-- KvWebPort
KvWebPort --> KvWebOptions : options
KvWebPort --> KvFailure : throws
```

## IndexedDB helpers
Lines: 59-140
request turns an IDBRequest into a Promise by setting onsuccess and onerror callbacks, and done does the same for a transaction with complete, error and abort. A Promise constructor takes resolve and reject functions, which is the bridge from callback APIs to await. openDatabase opens a database with an optional version and creates any missing object stores in onupgradeneeded. A comment says a blocked open is only a notice because the open completes once the other connection closes.

isJsonValue recursively checks that a value is JSON, rejecting undefined and non-finite numbers. compareUtf8 compares strings by code point because, as the comment says, code point order equals UTF-8 byte order while IndexedDB compares UTF-16 code units, which differs above U+FFFF. storeName, keyName, jsonValue, scanLimit and batchOps validate arguments and throw KvFailure with kind invalid and a specific message.

## The port class
Lines: 141-196
KvWebPort implements KvHostPort. It keeps a private db, a lane Promise, a closed flag and a pending Map. The constructor uses a parameter property to store options. connect opens a database and sets onversionchange to close and clear it, so another connection that adds a store is not blocked. handle checks that a factory exists, reads the locale, closes the connection if the name changed, connects, and when the store is missing closes and reopens with a version bump so onupgradeneeded can create it.

serial chains work onto a lane promise so calls of one port run one at a time. The comment says a store added mid-flight would otherwise close the connection under another call's transaction. The new lane swallows errors with a handler that returns undefined, so one failure does not block later calls.

## Running an operation
Lines: 192-276
run throws if the port is closed, validates the store name, and defines allow, which throws a denied KvFailure when the allows function refuses. A switch over op handles each case. get checks read access, opens a readonly transaction, counts the key and returns found false or the value. put validates the value, checks write access, writes in a readwrite transaction, waits for done and returns the stored key. delete counts first so it can report existed. scan validates the prefix and limit, opens a cursor from a lower bound of the prefix, collects entries that start with the prefix, stops at the first key that does not, sorts by compareUtf8 and slices to the limit. batch validates, checks write access, returns applied 0 for an empty list, applies puts and deletes in one transaction, and on a throw aborts the transaction and rethrows.

## answer, defer and cancel
Lines: 277-329
answer runs the work through serial, then either returns ok with the result or races it against a timeout promise built with setTimeout. Promise.race resolves with whichever settles first. A finally block clears the timer. Any KvFailure maps to its kind and message, and anything else maps to io.

defer registers a pending entry under a key, rejects a closed port or duplicate key, runs answer, and delivers the outcome unless the entry was cancelled. cancel marks the entry cancelled and removes it. close sets closed, clears pending and closes the database. createKvWebPort returns a new port as the interface type.

```mermaid
sequenceDiagram
Kernel->>KvWebPort: answer op args
KvWebPort->>KvWebPort: serial lane
KvWebPort->>IndexedDB: transaction
IndexedDB-->>KvWebPort: result
KvWebPort-->>Kernel: Settled
```

The browser host's index re-exports this module. The kernel decides whether the program is granted kv access and passes that decision in as allows.
