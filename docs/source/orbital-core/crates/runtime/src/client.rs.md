## What this file is for
Lines: 1-20

This is the root of the client module in the runtime crate. Its doc comment says it holds the renderer-neutral client: the event transport (an in-process kernel or HTTP), the client-role kernel, and the client circuit of slots, entities and trait content that every renderer draws from. The file itself has no logic, only declarations.

The first lines gate a prelude import on the std feature being off, which is how the crate supports builds with and without the standard library.

## Modules and re-exports
Lines: 7-20

Nine pub mod lines declare the child modules: bridge, calendar, client_core, client_kernel, helpers, http, recurse, render_probe and runtime. Each is a file or folder beside this one, and pub makes each reachable from outside the crate. Modules are Rust's unit of privacy, and everything not marked pub stays hidden.

Three pub use lines lift the most used names up to the client level: ClientKernel from client_kernel, BridgeError and ServerBridgeBuilder from http, and SyncServerBridge, which is only compiled when the client-http cargo feature is on. A cfg attribute removes an item from the build when its condition fails. Re-exporting lets callers write client::ClientKernel instead of the longer path.

```mermaid
flowchart LR
A[client] --> B[client_kernel]
A --> C[http]
A --> D[client_core]
A --> E[6 more modules]
```

## How the rest of the crate uses it
Lines: 20-20

Renderers and shells import from this module. What each child module does is defined in its own file, so none of that is claimed here.

```mermaid
flowchart LR
A[renderers] --> B[client]
B --> C[ClientKernel]
B --> D[ServerBridgeBuilder]
```
