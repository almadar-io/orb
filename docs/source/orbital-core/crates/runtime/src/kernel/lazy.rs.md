## What this file is for
Lines: 1-60
This file implements lazy orbitals, rule EXEC-LOAD-2. A program can declare that some orbitals are used lazily, and the kernel then keeps a small stub for each one and loads the real orbital only when a request or event reaches it. The file is part of the kernel module and uses super::* to borrow its names, such as RuntimeKernel, KernelError and OrbitalSchema, which are defined elsewhere.

LazyProgram is a struct with one public field, the resolved schema. LazySource is a trait with a single method, read, that takes a relative file path and returns Result<LazyProgram, String>. The bounds Send + Sync mean any implementor can be shared across threads. A host installs one to say it loads lazy orbitals through the kernel. FileLazySource is the file-based implementation: beside builds it from the folder of a booted program, and read joins the path, parses it with parse_schema_file and maps the error into a message naming the path.

Stub is a private Clone struct holding what the kernel remembers about an unloaded orbital: its schema name, an optional after marker, whether its listeners are registered, its places, orbital name, file, pages and traits. LazyObserver is a type alias for a boxed-style trait object function, dyn Fn, that a host runs on each newly registered lazy program. LazyOrbitals groups the source, observer and pending list, each in an RwLock, which allows many readers or one writer.

```mermaid
flowchart LR
A[LazySource] --> B[FileLazySource]
C[LazyOrbitals] --> A
C --> D[Stub]
C --> E[LazyObserver]
```

## Recording stubs
Lines: 61-170
joined builds a file path beside the importer using rsplit_once, which returns an Option of the two halves and is matched on. copy_of clones the source, observer and pending list into a new LazyOrbitals, and holds_listeners_of checks whether a pending stub owns a trait.

On RuntimeKernel, set_lazy_source and on_lazy_loaded install the source and observer, and lazy_pending lists the orbital names in declaration order. register_lazy_stubs returns Ok with an empty list when no source is installed, so a kernel without a source records nothing. Otherwise it walks the schema's lazy_pages and calls add_stub_page, which merges a page into an existing stub, skips orbitals already pending or registered, and decides whether the orbital must load at boot: it does when it serves an endpoint, which it learns from the protocol spec, or when any trait runs background ticks. The function returns that boot list.

The language idea is the Result with the question mark operator, which returns early on error and converts nothing here since the types already match. Iterators such as find, any and flatten replace manual loops.

## Listener order
Lines: 171-253
register_stub_listeners registers the listeners of pending stubs that follow a given orbital, so a lazy orbital's listeners hold the same position its eager twin would. It takes a write lock, filters with a closure, and registers each listen through listener_manager, turning a String error into KernelError::Internal with map_err.

require_stub_listeners_placed matches on find and returns an error naming an orbital that follows one the program does not hold, using Option and Result in one match. lazy_trait_mode and lazy_routed_traits are small read queries using find_map and flat_map.

inherit_lazy_stubs serves a forked session: it copies the parent's stubs, registers their listeners unless the fork shares the parent's, and follows the parent's listener order.

## Loading on demand
Lines: 254-359
ensure_orbital_loaded is the public entry. It returns Ok if the orbital is not pending, clones the stub out of the lock, builds a failed closure that wraps a reason in KernelError::LazyLoad, gets the source with ok_or_else, reads the file, and checks that the file really declares the named orbital, listing what it does hold if not. Then it calls register_schema_from, runs the observer if present, and logs with info.

ensure_trait_loaded and ensure_route_loaded find the owning orbitals by trait name or by route path with path_matches_pattern, then load each with try_for_each, which stops at the first error. resolve_lazy_stubs drops stubs whose orbitals are now registered, using retain.

```mermaid
sequenceDiagram
participant H as Host
participant K as Kernel
participant S as LazySource
H->>K: dispatch or route
K->>S: read file
S->>K: LazyProgram
K->>K: register and observe
```

## Tests and how the crate uses this file
Lines: 360-769
The tests build programs from JSON with serde_json::json!, define a Files source that counts reads, and cover many cases: boot reads no file, the first request for a route loads once, an event delivered to a lazy listener behaves like an eager one, direct dispatch loads, ticking orbitals load at boot, read failures name the orbital and keep the stub, forks inherit stubs, listener order matches the eager twin, client-only traits never trigger a server load, and FileLazySource reads a temp file.

The rest of the kernel calls these methods from registration, dispatch and routing code, which are defined in other files.
