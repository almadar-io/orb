## What this file is for
Lines: 1-27
This file keeps a browser host's credential rows in chrome.storage and hands the kernel's vault its master key. It imports EntityRowSchema, runRowWrite and EntityRow from the core package, and CredentialVault, CredentialRowsPort and CredentialVaultModule from shell-web. The kernel encrypts and reads the rows; this host only stores them.

ChromeStorageArea is an interface naming the slice of chrome.storage the host uses: get, set and remove, all returning Promises, with values typed as plain objects. CREDENTIAL_ROWS_ENTITY is a private name. CHROME_CREDENTIAL_ROWS_KEY and CHROME_CREDENTIAL_MASTER_KEY are exported storage keys.

gates is a WeakMap from a storage area to an object holding a tail promise. A WeakMap holds its keys weakly, so a discarded storage area is garbage collected along with its gate. gateOf returns the existing gate or creates one whose tail is an already-resolved promise. The comment says every rows port over the same area in this context shares one gate, so their writes are serialized.

## The rows port
Lines: 28-68
chromeCredentialRows returns a CredentialRowsPort. Its read function gets the array stored under one key, returns an empty array when nothing is held, and parses the value with EntityRowSchema.array().safeParse. If the parse fails it throws an Error naming the key and the Zod message, so an unreadable store is not read as empty.

change is a generic function over T. It takes a pure function from the current rows to new rows and a result, and chains it onto the gate's tail: read the rows, apply the work, write them back with storage.set and return the result. The new tail swallows errors with a handler that returns undefined, so one failure does not block later calls. The comment says reads and writes are applied one after another, so a conditional delete is atomic against other rows ports in this context, and notes honestly that chrome.storage has no compare-and-set, so another extension context such as a popup is not covered.

The returned object implements list, create, update and delete. list waits for the gate, then reads. create appends a row, update maps over rows merging data and keeping the id, and delete calls runRowWrite from the core package with a delete operation and reports whether the outcome kind was deleted, so the delete semantics live in core.

```mermaid
sequenceDiagram
Vault->>RowsPort: create row
RowsPort->>Gate: wait for tail
Gate->>Storage: read rows
Storage-->>RowsPort: rows
RowsPort->>Storage: set new rows
```

## The vault and its master key
Lines: 69-87
randomMasterKey makes 32 random bytes with crypto.getRandomValues and writes them as 64 hexadecimal characters, using Array.from with a mapping function and padStart. createChromeCredentialVault is async. It reads the master key from storage, checks with typeof and in that the value is an object with a string key field, and otherwise mints a key and stores it. It then calls CredentialVault.open with a new kernel CredentialVault built from the key and the rows port.

The comment says the master key lives in the same extension storage, so the browser's own storage isolation is what protects the rows. The host index re-exports these names, and the extension worker calls createChromeCredentialVault with the kernel module it loaded.

```mermaid
flowchart LR
A[Master key] --> C[createChromeCredentialVault]
B[Rows port] --> C
C --> D[CredentialVault]
```
