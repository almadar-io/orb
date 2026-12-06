## What this file is for
Lines: 1-20
This file holds one helper for identity-keyed event routing, labelled Almadar Rabit V4, Phase 4, for the interpreter path. The header says the runtime used to route cross-trait events by name: the bus key was the event name and source filtering compared orbital and trait name strings. A mid-session rename updates a node's own display name but not the strings held by references, so name routing broke after one; the emitter would stamp the new name while the listener held the old one.

The fix is that routing resolves by id when the schema carries ids, and falls back to name while both are carried. Ids are stable edge keys, since a rename never touches an id. Legacy schemas without ids take the name path unchanged.

## eventRouteKey
Lines: 22-33
eventRouteKey takes an event name and an optional event id, typed as the branded EventId type from core or a plain string. It returns the id prefixed with the text at-evt and a colon when an id is present, and the name otherwise. The prefix namespaces the key so an id can never collide with a bare event name. The test is truthiness of the id, so an empty string also falls back to the name.

The comment adds that the event envelope keeps the human name as its type, so only the routing key changes; observability, the client re-broadcast wire shape and wildcard listeners are untouched.

```mermaid
flowchart LR
A[Event name] --> C[eventRouteKey]
B[Event id] --> C
C --> D[Routing key]
```

## How the crate uses it
Lines: 33-33
The package index re-exports it. The EventBus in the events folder accepts the routing key on emit, and code that emits and subscribes computes the key with this function; those callers are defined elsewhere.
