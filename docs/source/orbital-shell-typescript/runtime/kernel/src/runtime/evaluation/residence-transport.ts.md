## What this file is for
Lines: 1-17
This file builds a transport that decides where each leg of a dispatch runs. The header cites rule EXEC-DIST-6: a browser leg runs in-process against the browser store and a server leg goes to the server. The kernel sets residence on every leg and mount request it builds and refuses a dispatch that needs both, so this transport derives nothing from a trait's effects. A leg with no residence, a stateful leg, carries no row work and goes to the server when there is one, else runs in-process.

It imports the EventRequest type from core and the EventTransport type from the client folder. ResidenceTransportOptions is an interface with a local transport, an optional remote transport, marked with a question mark because a static host has no server, and a readonly Set of browser entity names from the kernel's program surface.

## The routing function
Lines: 19-29
createResidenceTransport destructures its options. The inner arrow function route takes an orbital name and a request and returns one of the transports. It compares the residence field, a string literal, to browser and server. For a server leg with no remote it throws an error naming the orbital and event; otherwise it returns the remote, or for no residence the remote with the nullish coalescing operator falling back to the local one.

```mermaid
flowchart LR
A[Request] --> B[route]
B --> C[local]
B --> D[remote]
```

## The returned transport
Lines: 31-50
The function returns an object literal that implements the EventTransport interface. register registers the schema with the local transport first, then with the remote when there is one, and returns the remote's result. unregister awaits both, using optional chaining for the remote. send picks a transport with route and forwards the call.

resolveRows picks the local transport when the reference's entity type is in browserEntities, else the remote, and throws when the chosen one has no resolveRows. The last line adds subscribe only when the remote has it, using a conditional spread and bind to keep the method's receiver.

```mermaid
sequenceDiagram
Client->>ResidenceTransport: send
ResidenceTransport->>ResidenceTransport: route by residence
ResidenceTransport->>Remote: server leg
ResidenceTransport->>Local: browser leg
```

## How the crate uses it
Lines: 50-50
The package index re-exports it. A browser host builds it from the local store transport in the same folder and a remote transport; the callers are defined elsewhere. The kernel's residence labels are decided in Rust.
