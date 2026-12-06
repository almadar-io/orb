## What this file is for
Lines: 1-19

This file defines the server bridge: the one trait through which a client talks to a server runtime, whatever the transport. The doc comment names two implementations, SyncServerBridge over HTTP for production and KernelBridge in process for headless verification and embedded runs. Both must produce the same EventResponse through the canonical constructor on EventResponse, so there is no per-transport conversion logic.

It sits in the client module of the runtime crate. The imports pull BridgeError from the http module, RowPage and RowSetRef for row resolution, the request and response types, and the kernel Value type.

## The ServerBridge trait
Lines: 17-96

ServerBridge is a trait with the supertraits Send and Sync. A supertrait bound means every implementor must also satisfy those traits. Here it lets the desktop and game clients move an Arc of dyn ServerBridge, a trait object behind shared ownership, into a background request thread.

Only send_event_with_options is required. The other methods have default bodies, which is how a trait offers optional capabilities. send_request takes a full EventRequest and by default narrows it to send_event_with_options, dropping the traits, entity map and client id. resolve_rows and seed_trait default to returning a BridgeError::InvalidRequest, so a bridge without the capability refuses and never answers with an empty page. open_feed returns an Option of a boxed HostFeed and defaults to None. set_bearer defaults to doing nothing, and tick defaults to an empty success response.

```mermaid
classDiagram
ServerBridge <|-- SyncServerBridge
ServerBridge <|-- KernelBridge
ServerBridge --> EventResponse : returns
ServerBridge --> BridgeError : fails with
```

## The HTTP implementation
Lines: 98-135

This impl block exists only when the client-http feature is on. SyncServerBridge already has inherent methods with the same names as the trait methods, so each trait method calls the inherent one using the fully qualified path. The comments say this disambiguates the call. Without it, a call on self would resolve to the trait method and recurse forever. send_request here posts the request as is, so the traits and client id survive, and open_feed wraps the feed in a Box::new to make a trait object.

## seed_into and the KernelBridge struct
Lines: 137-233

seed_into is a pub(crate) function, visible only inside the crate. It asks the kernel whether any created row misfits the entity declaration, returns an Err string if so, and otherwise creates each row in the in-memory cache. It is shared with ClientKernel so the loop exists once.

KernelBridge owns a RuntimeKernel, the schema, an Arc of the InMemoryEntityCache and, on native std builds, an optional NativeHost. The cfg attributes on the field and its uses remove the host on wasm. new builds a cache, keeps a typed Arc clone, and passes another clone coerced to Arc of dyn EntitySource to the kernel, so rows seeded through the typed handle are visible to the kernel at once. Registration errors are wrapped in EntryError with map_err. host_natively consumes self, builds the NativeHost with the program's grants, and returns the updated bridge, a builder style.

run takes two closures as impl FnOnce parameters. If a host exists, it runs the resumable dispatch and drives it with drive_concurrent, answering each ask through the host. Otherwise it runs the bare dispatch. Both error kinds are mapped to BridgeError::Server.

## Discovery and the trait implementation
Lines: 235-382

seed forwards to seed_into. orbital_traits finds the orbital by name and keeps the names of inline traits with filter_map and a match, which skips references. send_discovered_event handles a request that names no trait. It asks the kernel which traits handle the event in their held state, dispatches to all of them, and builds the response with from_discovery.

The impl of ServerBridge for KernelBridge overrides several methods. resolve_rows calls the kernel. send_request uses let-else to fall back to a single event unless the request has a mount, and otherwise dispatches a route mount, builds a response and seals the outcomes. send_event_with_options sends to discovery if no trait is named, otherwise runs a full cross-trait dispatch and logs with tracing. seed_trait builds a snapshot, restores it and marks the trait as seeded past its lifecycle. tick runs one scheduled tick on the kernel.

```mermaid
sequenceDiagram
Client->>KernelBridge: send_event_with_options
KernelBridge->>RuntimeKernel: dispatch
RuntimeKernel-->>KernelBridge: outcomes
KernelBridge-->>Client: EventResponse
```

## Tests and how the crate uses this file
Lines: 384-468

The tests build a small program with an os/read-file effect and three bridges: hosted and granted, hosted and ungranted, and unhosted. They check that the granted read reaches the success emit with the file bytes, that an ungranted path is denied by the same host, and that a bridge with no host answers no ask. Other crate code holds a bridge as a trait object, so a client does not know which transport is behind it. The code that constructs bridges is defined elsewhere.
