## What this file is for
Lines: 1-41
This file holds the driver for the benchmark row R0-client. It runs the client-role EmbeddedKernel in the same process. According to the header comment, a server leg is returned in the wire format instead of being run, which makes these traces the reference for the C ABI and WASM rows R1, R2 and R3. The state map and trace shape match r0_session.rs.

It imports Driver, Fixture, Scenario, Session and Step from crate::scenario_bench, which the benchmark main declares as a module. The two public types are R0ClientDriver, a unit struct, and EmbeddedSession, which owns an EmbeddedKernel and a Vec of the orbital's trait names.

The Driver implementation sets the associated type Open to EmbeddedSession. In open it decodes the schema, then finds the orbital whose name matches the scenario, with find and ok_or_else turning a missing match into an error string. filter_map then keeps only the traits that have a name, using trait_name, which returns an Option. The question mark operator returns early with the error. EmbeddedKernel::new takes the schema and the label bench.

```mermaid
flowchart LR
A[R0ClientDriver] -->|open| B[EmbeddedSession]
B --> C[EmbeddedKernel]
B --> D[trait names]
```

## Dispatching a step
Lines: 42-86
The Session implementation turns a step into the trace entry. It decodes the payload, using an empty object when there is none, and calls the kernel's dispatch, which returns a wire value. serde_json::to_value turns it into a JSON tree so fields can be read by name.

It then builds a states map. For every trait name of the orbital it asks get_state, and inserts only non-empty answers. Here get_state returns a String, while the server kernel in the sibling file returns an Option, a difference that shows the two kernels have different APIs. If the dispatched trait has no state, the function returns an error.

The wire value is indexed with square brackets, which yields JSON null for a missing key rather than panicking. The emittedEvents array is mapped into objects with an event and a payload, with get and cloned to copy an optional field. The clientEffects array is read with and_then and as_array, and unwrap_or_default gives an empty Vec when absent. The json! macro builds the final object with the trait, the event, the states, the effects and the emits.

The rest of the crate does not use this file. The benchmark main uses R0ClientDriver when ALMADAR_BENCH_ROLE is client.

```mermaid
sequenceDiagram
participant B as bench
participant S as EmbeddedSession
participant K as EmbeddedKernel
B->>S: dispatch step
S->>K: dispatch
K-->>S: wire
S->>K: get state
S-->>B: trace entry
```
