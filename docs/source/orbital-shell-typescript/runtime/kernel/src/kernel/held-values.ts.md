## What this file is for
Lines: 1-23
This file holds render values that a browser kernel hands to its host only once. Under rule EXEC-DIST-16, the kernel writes a value it already sent as an object with a dollar held key and an id, and the first time as that object with a value too. One HeldValues per kernel keeps each value by id, so every answer that names it reads the same frozen object until the kernel releases the id.

It imports the JsonValue type. JsonObject is a type alias for an index signature object. HELD_MARKER is the exported key name. isObject is a type guard for plain objects. freezeDeep walks a value and calls Object.freeze on every object, children first, stopping at already frozen ones; freezing makes any later mutation fail, so shared values cannot be changed by accident.

```mermaid
flowchart LR
A[freezeDeep] --> B[HeldValues]
C[HELD_MARKER] --> B
```

## The HeldValues class
Lines: 25-52
HeldValues has a private Map from number to JsonValue. The size getter reports how many are held. read is generic: it parses the text and, only when the text contains the marker, rewrites the parsed tree in place through resolveWithin. release parses a JSON array of ids and deletes them. resolveWithin loops over array indexes or object keys and replaces each child with the result of resolved.

## Resolving one node
Lines: 54-75
resolved handles a node. A non-object or an object without a numeric marker is searched deeper and returned. A node with a value is the first sending: its inside is resolved, the value is frozen, stored under the id, and returned in place of the node. A node without a value is a reference: the stored value is returned, or the function throws that it was never handed or was released.

```mermaid
stateDiagram-v2
Sent --> Held : first time with value
Held --> Shared : reference by id
Held --> Released : release
```

## How the crate uses it
Lines: 75-75
The frame applier takes a HeldValues to decode each frame, and the kernel client releases ids the kernel lets go of. Those files are defined elsewhere in the kernel folder.
