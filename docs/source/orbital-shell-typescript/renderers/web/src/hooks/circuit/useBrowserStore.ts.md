## What this file is for
Lines: 1-24
This file defines the hook that opens the browser store for entities a program marks as persistent in the browser. There is one database per app and viewer locale. The hook reports none when the program declares no such entity. The kernel's native memory store holds and queries the rows, the database persists them, and a failure to open becomes a state the host shows, never a silent fallback to another store.

The imports take React hooks, the OrbitalDefinition type, the functions orbitalInlineEntities and storesRowsInBrowser from @almadar/core, browserStoreName and openBrowserStore from the runtime folder, persistedMemory, the kernel engine hook and the error class KernelLoaderMissingError, and the BrowserStore and PersistenceAdapter types.

BrowserStoreState is a discriminated union: each member has a status string literal of none, opening, ready or failed, and some carry a store or an error. The tag lets code narrow with a status check. The function signature takes the app name, a readonly array of orbitals, an optional locale and an optional formerAppName used to move rows filed under an old name once.

```mermaid
stateDiagram-v2
[*] --> none
[*] --> opening
opening --> ready : opened
opening --> failed : error
```

## The effect
Lines: 25-57
useMemo collects entities by flat mapping the orbitals through orbitalInlineEntities and filtering with storesRowsInBrowser. The initial state is none or opening, chosen by a lazy initializer. The effect resets to none when there are no entities. Otherwise it sets opening and defines an async open function with a try and catch.

open throws the missing loader error if no engine is present, calls openBrowserStore with the derived database name, and returns quietly on null. It keeps the opened database in a variable, builds the persisted memory store from the engine's loaded module, database, entities and locale, and sets ready unless the effect was cancelled. Errors are normalised to an Error with an instanceof check. The void operator marks the promise as intentionally not awaited. The cleanup sets a cancelled flag and closes the database with optional chaining, so a late result never touches state after unmount.

The circuit kernel hook, defined elsewhere, uses this state to decide when to boot, and the store type is a core PersistenceAdapter.
