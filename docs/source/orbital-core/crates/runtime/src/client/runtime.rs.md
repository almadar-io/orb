## What this file is for
Lines: 1-15

This module defines the client-side runtime: a thin wrapper around the crate's RuntimeKernel. A browser or desktop client does not run its own state machine logic. It builds a kernel in the Client environment and forwards calls to it.

The imports show the pieces involved. InMemoryEntityCache is the entity store, KernelConfig configures the kernel, and ProcessEventResult and RuntimeStats are the result types. TraitState comes from the evaluator crate, and Value is the dynamic value type from the base crate. Arc is imported for shared ownership of the entity store.

## Event and request types
Lines: 16-71

OrbitalEvent is a plain struct with a trait name, an optional entity id, an event name and a payload Value. It derives Debug and Clone, so a caller can print it or copy it freely. Its new constructor takes impl Into of String arguments, a generic bound that accepts both str slices and owned strings. The with_entity and with_payload methods take self by value and return it, which is the builder pattern. Because ownership moves through each call, the calls chain without borrowing problems.

ProcessEventRequest is a similar struct, used when an event is delegated to a server, and its entity id is required instead of optional. RuntimeConfig holds the optional server_url, an offline_mode flag and a debug flag. It derives Default, so a config with no server, online and quiet is available at no cost.

```mermaid
classDiagram
OrbitalEvent --> Value : payload
ProcessEventRequest --> Value : payload
OrbitalClientRuntime --> RuntimeConfig : config
OrbitalClientRuntime --> RuntimeKernel : kernel
```

## OrbitalClientRuntime
Lines: 73-164

OrbitalClientRuntime owns a RuntimeConfig and a RuntimeKernel. The with_config constructor builds an in-memory entity cache inside an Arc, creates a KernelConfig for the Client environment, and passes both to RuntimeKernel::new. A comment explains that connection settings stay on the runtime's own config and only the environment crosses into the kernel.

Most methods are one-line delegations. register_schema and stats forward directly. process_event passes the event's fields by reference, using as_deref to turn an Option of String into an Option of str, and clones the payload. It maps the kernel's error into a String with map_err, so callers of this wrapper see a simple error type. get_state forwards to the kernel.

The cache methods go through the kernel's entity_source. cache_entity creates a row and discards the result, and its entity id parameter has a leading underscore to show it is unused. get_cached_entity reads a row, turns the Result into an Option with ok, and clones out of the shared reference. has_server is true only when a server url is set and offline mode is off. A Default impl calls new.

```mermaid
sequenceDiagram
participant C as Caller
participant R as OrbitalClientRuntime
participant K as RuntimeKernel
C->>R: process_event
R->>K: process_event
K-->>R: ProcessEventResult
R-->>C: Result with String error
```

## The tests
Lines: 166-295

The tests build a small schema from a JSON string with from_json_str, with a Counter entity and a trait that has idle and counting states. They cover runtime creation with zero registered schemas, schema registration giving one schema and one trait, and processing a START event that moves the trait from idle to counting. They also read the state back and round-trip an entity through the cache, including clearing it.

## How the crate uses it
Lines: 295-295

Other code in the client module creates an OrbitalClientRuntime when it needs the kernel's behaviour without a server. The real semantics live in the kernel, which is defined elsewhere in the crate, so this file only adds client configuration and a simpler error type.
