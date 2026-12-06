## What this file is for
Lines: 1-33
This file adds optional localStorage persistence for the logger's runtime knobs. The header says it is disabled by default and a consumer must enable it, typically once at app entry. When enabled it reads the stored preferences blob and applies it through the setter functions, then writes the current state back on every config change through the observer hook. It is browser-only; in Node, with no localStorage, enabling does nothing.

It imports the observer subscription, the level functions and types from the logger file, and the runtime filter functions. DEFAULT_KEY is the storage key. StoredPrefs is an interface with three optional fields: a namespace filter, a level and a record of namespace levels. Two module-level variables hold the current key, which is a string or null, and the unsubscribe function.

## Storage helpers
Lines: 35-76
getStorage returns localStorage or null. It uses typeof to avoid a reference error and a try and catch for environments that throw on access, such as sandboxed iframes. write builds the preferences from the current filter, level and namespace levels, using Object.fromEntries to turn the Map into a record, and calls setItem inside try and catch that ignores quota errors, because logging must never throw from its own observer. read returns the parsed blob or null, with JSON.parse and a type assertion with as.

## Enabling and disabling
Lines: 78-130
enableLogPersistence takes a key with a default. It stores the key, reads any saved preferences and applies each present field through the setters, then unsubscribes the previous observer, if any, and subscribes write. That makes it idempotent: calling it again rebinds. disableLogPersistence unsubscribes and clears the key but keeps the stored preferences. clearLogPersistence removes the stored item and disables persistence.

```mermaid
stateDiagram-v2
Off --> On : enableLogPersistence
On --> Off : disableLogPersistence
On --> Off : clearLogPersistence
```

```mermaid
flowchart LR
A[observers] --> B[write]
B --> C[localStorage]
C --> D[enableLogPersistence]
D --> E[setLogLevel]
```

The three public functions are re-exported from the package index. The logger and runtime override files supply the state this file mirrors.
