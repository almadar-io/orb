## What this file is for
Lines: 1-9
This file holds a tiny observer list for changes to the logger's configuration. The header says persistence and debug-UI consumers subscribe here to react to any change of the level, the namespace filter or the per-namespace overrides. Observer is a type alias for a function with no arguments and no result, and a module-level Set holds the subscribed functions.

## Subscribing
Lines: 11-16
onLogConfigChange adds a function to the Set and returns an unsubscribe closure that removes it. Returning a cleanup function is a common pattern: the caller keeps it and calls it when it no longer wants updates.

## Notifying
Lines: 18-26
notifyLogConfigChange loops over the observers and calls each one inside try and catch with an empty handler, so an observer that throws can never break log dispatch. The comment says so.

```mermaid
sequenceDiagram
Persistence->>observers: onLogConfigChange write
Logger->>observers: notifyLogConfigChange
observers->>Persistence: write
```

## How the package uses it
Lines: 26-26
The logger file and the runtime override file call notifyLogConfigChange after a change, and the persistence file subscribes with its write function. Only onLogConfigChange is exported from the package index.
