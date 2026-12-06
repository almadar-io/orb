## What this file is for
Lines: 1-53
This file holds synced service vocabulary for the validator. The header says it was copied from a TypeScript source and can be regenerated with an npm script. Each vocabulary is a static HashSet of string slices.

Each set uses LazyLock from the standard library. A LazyLock runs its closure the first time the value is read and then stores the result, so a global set can be built at runtime without code that runs at startup. The static items are shared across threads, which LazyLock allows because it is Sync when its contents are.

SERVICE_TYPES holds rest, socket and mcp. REST_AUTH_TYPES holds api-key, bearer, basic and oauth2. RESERVED_SOCKET_EVENTS lists internal events such as INIT and CONNECT and the reserved names of socket.io, which custom events cannot reuse. MCP_CAPABILITIES lists tools, prompts, resources, sampling and logging. Each is built by calling into_iter on an array and collect into the set.

```mermaid
flowchart LR
A[SERVICE_TYPES] --> E[Lookup helpers]
B[REST_AUTH_TYPES] --> E
C[RESERVED_SOCKET_EVENTS] --> E
D[MCP_CAPABILITIES] --> E
```

## Lookup functions
Lines: 54-73
Four small public functions wrap the sets: is_valid_service_type, is_valid_rest_auth_type, is_reserved_socket_event and is_valid_mcp_capability. Each takes a string slice and returns whether the set contains it, so callers do not touch the static directly.

## Tests
Lines: 74-110
The tests module checks known members and a few non members for each helper, such as graphql not being a service type and MESSAGE not being reserved.

How the crate uses it: the sync module re-exports is_valid_service_type and RESERVED_SOCKET_EVENTS. The other items are available through the module path.
