## What this file is for
Lines: 1-42

This test module checks that when a schema is registered straight into the kernel, with no compiler resolve step, the entity of the host orbital never decides a trait's dispatch mode. A dispatch mode says whether a trait runs on the client, hybrid, or awaits the server.

kernel_with takes a persistence string and an optional linked entity name. It builds a trait named Pure whose GO transition sets a field on the entity, optionally adds a linkedEntity key by indexing the JSON value mutably, and wraps it in an orbital named Frames next to a second orbital named Rows. It creates a Server kernel with an in-memory entity cache and registers the schema. mode reads the dispatch mode of Pure out of trait_snapshot, indexing the BTreeMap and taking the second element of the tuple.

```mermaid
flowchart LR
A[kernel_with] --> B[trait_snapshot]
B --> C[DispatchMode]
```

## The tests
Lines: 44-74

An undeclared trait on a runtime orbital awaits the server, shown as PersistedAwaited. A client trait on a persisted orbital is HybridClientOnly; this test clones the trait definition out of the registry, sets its dispatch field to Client, and calls dispatch_mode_of directly, an example of copying a value so a test can change it. An unlinked trait on a persistent orbital also awaits the server. A declared binding to another orbital's entity wins and gives PersistedAwaited.

## How the crate uses it
Lines: 74-74

The file is test only. It pins the rules in the kernel's dispatch_mode_of, which is defined elsewhere.
