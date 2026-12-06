## What this file is for
Lines: 1-12
This file holds the hosts that answer asks in place: a stand-in for async hosts, a blocking host, and the ports a blocking host holds. A host here is a value that turns an IoRequest into an IoAnswer. The file is in the resumable folder of the kernel module and starts with use super::* for the request and answer types defined in sibling files.

HostAnswered is a zero-size struct that derives Debug, Clone, Copy and Default. It stands in for a store, service or substrate host where an async host answers through Progress::Await and has no synchronous handler. Anything that reaches it outside a resumable run fails with a fixed message, HOST_ANSWERED.

## HostAnswered as a stub
Lines: 13-58
HostAnswered implements three traits: EntitySource, ServiceHandler and SubstrateHandler. A trait declares methods a type promises to have, and each impl block supplies them. Every read or write method returns Err with the same message, clear does nothing, and count returns 0. The unused parameters are written with underscore patterns. This is the null object pattern: a value that satisfies a trait interface and refuses to do real work, so a kernel can be built without a real handler yet fails loudly if the path is used wrongly.

## BlockingHost
Lines: 60-162
BlockingHost holds borrowed references with an anonymous lifetime: a &dyn EntitySource and optional &dyn ServiceHandler and &dyn SubstrateHandler. dyn means a trait object, dispatched at run time. Its answer method matches on the IoRequest and builds an IoAnswer for each kind. ReadRow uses find on the source and turns a missing row into Null with map_or. ListRows lists. QueryRows has two arms that differ by the project field, Rows or Ids, each matching the QueryAnswer enum into the right IoAnswer or a declined or failed one. CommitRows calls commit_on from answer.rs. WriteRows returns WriteUnsupported when the source has no write_batch. The row verbs, CallService and CancelCall use the handlers when present and otherwise answer with an error string. Substrate uses its handler or a no-host failure; GuestOpen runs its work; Guest answers that this host starts no guest kernels.

All the remaining request kinds, listed in one or-pattern with the pipe symbol, are passed to answer_ports with no host. The match is exhaustive, so adding a new IoRequest variant forces a decision here.

```mermaid
flowchart LR
A[IoRequest] --> B[BlockingHost answer]
B --> C[EntitySource]
B --> D[ServiceHandler]
B --> E[SubstrateHandler]
B --> F[answer_ports]
```

## Ports and the PortHost
Lines: 164-204
answer_with_ports is the same but with the host's own asks answered by a PortHost. The same group of request kinds goes to answer_ports with Some(ports). A match guard on CancelCall, if os_completion_cancelled, answers a cancel of a deferred os call directly, and every other request falls to self.answer through the other binding.

PortHost holds a &dyn SecretSource, a &dyn Fn callback that receives each event of a stream with its call site, and, only on non-wasm std builds, an optional native OsHost. The cfg attribute on a struct field removes the field entirely in other builds. The answer.rs file calls these types, and hosts elsewhere in the crate build them to run dispatches.
