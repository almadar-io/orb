## What this file is for
Lines: 1-13
This file records which traits each client has mounted (EXEC-TICK-4). A server-role kernel uses it to decide which mount-scoped ticks to run. A client's entries leave when it unmounts them, when the host releases the client, and when its session is freed. The doc comment says the client role's own enter and leave ledger emits the $UNMOUNT messages this ledger consumes.

The file is a module of the kernel and starts with use super::*, which borrows RuntimeKernel and other names from the parent. It also imports BTreeMap and BTreeSet.

## The MountLedger struct
Lines: 9-54
MountLedger is pub(super), visible only to the kernel module, and derives Default, Clone, Debug, PartialEq and Eq. It holds one field, a BTreeMap from client id to a BTreeSet of pairs of orbital name and trait name. Ordered collections give a deterministic iteration order and let derived equality work.

mount takes traits as impl IntoIterator<Item = String>, so callers can pass a Vec or an iterator. entry returns the set for a client, creating it with or_default, and extend adds the pairs. If the set ends up empty the client is removed, so the map never keeps empty sets. unmount uses a let else to return early when the client is unknown, removes each pair, and drops the client when its set empties. release removes a client outright. holds scans every client with nested any calls for a trait name.

```mermaid
flowchart LR
A[mount] --> D[MountLedger]
B[unmount] --> D
C[release] --> D
D --> E[holds]
```

## The kernel methods
Lines: 55-128
A second impl block adds methods to RuntimeKernel. mount_client and unmount_client are generic over I and S, with where clauses I: IntoIterator<Item = S> and S: Into<String>, so callers may pass string slices or Strings; Into::into converts each. They take the write lock of mount_ledger.

release_request handles the $UNMOUNT request (EXEC-TICK-6). It returns None for any other event, an error response when no traits are named, and otherwise unmounts the traits for the client and answers success. Option wraps the whole response so the caller knows whether the request was its concern. release_client and trait_mounted are thin wrappers.

endpoint_mounted answers whether a trait is listed on a protocol endpoint page, directly or through a trait it embeds; each_inline_page and trait_refs_from are defined elsewhere, and the closure mutates a captured found flag. tick_runs combines three tests with ||: a background tick, a client holding the trait, or an endpoint mount. Dispatch and tick code elsewhere in the crate calls tick_runs and trait_mounted.
