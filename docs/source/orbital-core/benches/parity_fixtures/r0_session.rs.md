## What this file is for
Lines: 1-47
This file holds the driver for benchmark row R0. It uses the server-role RuntimeKernel, because the header says the TypeScript reference runtime (B1) is server-role and R0 must emit the same traces. The client-role EmbeddedKernel routes server legs out instead of running them, and the sibling file r0_client_session.rs measures that role.

The imports bring the Driver and Session traits and their data types from the shared scenario_bench module, plus RuntimeKernel, EntitySource, InMemoryEntityCache, EventResponse, OrbitalSchema, RuntimeEnvironment and Value from orbital_core. R0Driver is a unit struct and KernelSession owns a kernel and the trait names of the scenario's orbital.

In open, the schema is decoded from the fixture and the trait names are found the same way as in the client file, with find, ok_or_else and filter_map. The kernel is built for the Server environment with an in-memory entity cache held in an Arc and cast to a trait object, Arc of dyn EntitySource. Arc is a shared pointer with atomic counting, which lets the kernel share the cache. register_schema loads the schema and returns a Result, mapped to a String error.

```mermaid
flowchart LR
A[R0Driver] -->|open| B[KernelSession]
B --> C[RuntimeKernel]
C --> D[InMemoryEntityCache]
```

## Dispatching and building the trace
Lines: 48-92
The Session implementation decodes the payload and calls the kernel's dispatch, which here returns a list of outcomes. EventResponse::from_process_results turns those outcomes into the response shape the wire uses, from the outcomes, the trait name and the event name. serde_json::to_value turns it into a JSON tree.

For the states map, each trait name is looked up with get_state, which returns an Option of a record, and if let Some(state) takes the current_state field only when one exists. Compare this with the client file, where get_state returns a string. If the dispatched trait has no state in the map, the function returns an error saying it is not registered under the orbital.

Emitted events and client effects are extracted from the response with the same pattern as in the sibling file: as_array, map, cloned and unwrap_or_default. The json! macro builds the trace entry with the trait, event, states, effects and emits.

The benchmark main uses R0Driver for the default role and for the criterion run, and the comment says every benchmark row reports states the same way so traces can be compared across rows.

```mermaid
sequenceDiagram
participant B as bench
participant S as KernelSession
participant K as RuntimeKernel
B->>S: dispatch step
S->>K: dispatch
K-->>S: outcomes
S->>K: get state
S-->>B: trace entry
```
