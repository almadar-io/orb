## What this file is for
Lines: 1-14
This is the crate root of the runtime crate. It declares every module and re-exports the main types. The doc comment says the RuntimeKernel owns the whole runtime lifecycle: schema registration, trait resolution, event processing, effect execution, state rendering and listener wiring, so that the client and server crates become thin wrappers.

The crate attribute cfg_attr turns on no_std when the std feature is off. Directories under src are only for organization; each module uses a path attribute so its public path stays flat at the crate root.

## Kernel and client modules
Lines: 12-69
Under extern crate, the crate aliases the orbital core std crate as std when the std feature is off, so code can keep writing std paths in a no_std build. Then come the kernel modules, each declared as pub mod with a path attribute pointing into the kernel folder: config, callsite_capture, dispatch_memory, dispatch_trace, listener, resumable and many more. The path attribute is how Rust decouples file layout from module tree.

The client group follows, mostly gated by cfg feature std, such as desktop_protocol and the client module itself. render_store is pub(crate), so it is private to the crate. Feature gates are conditional compilation: the item exists only when the condition holds.

```mermaid
flowchart LR
A[lib root] --> B[kernel modules]
A --> C[client modules]
A --> D[stores]
A --> E[security]
```

## Stores, drivers and security
Lines: 70-106
The stores group holds the row stores, kernel drivers over raw ports: entity_access, entity_source, row_query, store_driver, and the std-only sidecar_store and vector_store. Drivers are the sans-I/O step machines the stores speak over; the tls module needs the wire-drivers feature.

The security group holds secret_source, credential_admin, credential_store, credentials and lenient. The credentials module is gated on std and on not targeting wasm32, using cfg all and not to combine conditions.

## Host, effects, embed and verify
Lines: 107-134
The host group has agent_ports, kv_host, native_host, memory_release, credential_transport and os_host, mostly limited to native non-wasm targets. Then effects and embed are declared as ordinary modules whose files live in directories of the same name, and render_report is the layer two render verification module.

## Re-exports
Lines: 136-158
The closing block uses pub use to flatten the public API. It re-exports configuration types, the dispatch mode function renamed with as to compute_dispatch_mode, entity access functions, the kernel types such as RuntimeKernel and ClientDispatch, the lazy sources, listeners, result types, theme types from the base crate, the tick clock and TraitOwners. A re-export lets users write the crate root path while the item lives deeper.

```mermaid
flowchart LR
A[kernel module] -->|pub use| B[crate root]
C[entity_access] -->|pub use| B
D[process_result] -->|pub use| B
```

Every other crate in the workspace that depends on the runtime reaches these items through this root; those users are defined elsewhere.
