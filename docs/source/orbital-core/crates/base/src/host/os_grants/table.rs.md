## What this file is for
Lines: 1-24
This file holds the grants a kernel keeps per orbital. Each orbital has an effective set, which is the app level its program declares plus its own, and there is also the app level alone, which answers an ask that names no orbital. It is a small file in the os_grants module of the host part of the base crate of orbital-core. The imports bring in EntryProblem, OsAnchors, OsGrants and OsRequirement from the parent module, the OrbitalSchema type and BTreeMap.

OsGrantTable is a struct with two private fields, the app grants and a BTreeMap from orbital name to grants. It derives Debug, Clone, Default, PartialEq and Eq. Private fields mean code outside the module can build a table only through its functions. A From implementation turns a single OsGrants into a table with no per-orbital sets, which is what a host holds when it has no per-orbital declarations. Implementing From gives callers the into method for free.

```mermaid
classDiagram
OsGrantTable --> OsGrants : app
OsGrantTable --> OsGrants : per orbital
OsGrantTable ..> OsRequirement : allows
```

## Registering and looking up
Lines: 26-60
register adds a program to the table. It unions the program's app-level grants into the app set. For each orbital it uses the entry API on the map: entry gives a slot for the name, or_default creates an empty set if missing, and union merges the orbital's effective grants, which the schema computes with orbital_os_grants. Registering several programs therefore accumulates their grants under each orbital name.

for_orbital returns a reference to the grants for an ask. It looks up the name with and_then and falls back to the app level with unwrap_or, so an ask that names no orbital, or one no program registered, is answered with the app set. The return type is a reference tied to the table's borrow. allows is the one check every host makes: it asks the right set whether it covers an OsRequirement. declared unions every set into one value, for reports and device claims, and never to answer an ask.

## Emptiness and anchors
Lines: 62-84
is_empty is true when the app set and every orbital's set are empty, using all with a function path, OsGrants::is_empty, as the predicate. resolve_anchors resolves the anchored entries of every set under the host's anchors and returns a new table with a list of the entries that grant nothing. It calls resolve_anchors from anchors.rs on each set, and adds each problem only once, comparing path and message with any on the already collected list, so the same bad entry copied onto several orbitals is reported one time.

The kernel and the hosts, defined elsewhere, build one OsGrantTable per loaded program and call allows with the name of the asking orbital whenever an os operation is asked.

```mermaid
sequenceDiagram
participant Host
participant OsGrantTable
participant OsGrants
Host->>OsGrantTable: allows with orbital and need
OsGrantTable->>OsGrants: for_orbital then allows
OsGrants->>Host: true or false
```
