## What this file is for
Lines: 1-19
This file is the backend neutral core that the web and native shells share in the Dioxus runtime crate. Its doc comment says there is one schema pipeline, one event circuit made of KernelBridge and ClientCore, and one pattern registry. The shells differ only in how the virtual DOM is painted and how user events arrive. It was extracted from web.rs so that neither shell carries a copy.

The imports bring in Arc, the KernelBridge, ServerBridge and ClientKernel types from orbital_core, OrbitalSchema and Value, and the crate's own AppState, APP and ClientCore. The constant NS is the log namespace string almadar::ui_wasm_dioxus, written with double colons because Rust tracing targets use that separator.

## Mounting a program
Lines: 21-101
mount_core takes schema JSON, parses it with parse_schema, and maps the error into a String using map_err, which converts the error type of a Result without touching a success value. It returns a pair of counts, orbitals and traits, on success. mount_schema does the same for a program already parsed. It builds a KernelBridge over a clone of the schema and wraps it in an Arc, a shared reference counted pointer, then calls client_circuit and mount_circuit. The question mark operator returns early with the error.

mount takes a caller supplied bridge typed Arc of dyn ServerBridge, a trait object, so a live server or a seeded kernel can be used. client_circuit builds a ClientKernel with Some of the bridge and wraps it into a ClientCore through with_client_kernel. The server legs of the client role kernel go to the bridge.

mount_remote exists only under a cfg attribute: the native-http feature on and the target not wasm32. It installs a server backed circuit without mounting a page first, so the native root can open the window before any HTTP runs. It sums trait counts with iter, map and sum, builds the default registry, and stores an AppState with remote true.

mount_circuit takes a ClientCore, mounts the page blocking, settles for eight rounds, logs state, slot names and trait content names with tracing fields, builds the registry and stores an AppState with remote false in the APP cell. The APP cell is accessed through with, which indicates a thread local; its definition is in the app module, elsewhere.

```mermaid
flowchart LR
A[mount_core] --> B[mount_schema]
B --> C[client_circuit]
D[mount] --> C
C --> E[mount_circuit]
E --> F[APP cell]
```

## Using the mounted circuit
Lines: 103-185
with_core runs a closure against the mounted circuit. It is generic over the return type R and takes impl FnOnce of a mutable ClientCore. It borrows the APP cell mutably, maps the state through the closure, and turns None into an error with ok_or_else. RefCell borrows are checked at run time, not at compile time.

drive_event takes an event name and payload JSON. Empty text becomes Value::Null, otherwise serde_json parses it. It then drives the event blocking, settles for eight rounds, and records that it ran in a local flag set from inside the closure. If the app was not mounted it returns an error. snapshot_json builds a JSON value with the current state, the slot names and the trait content, using the json macro, and returns it as a string. current_state_string returns a clone of the state. unmount sets the cell back to None. drive_ticks fires every due scheduled tick through drive_ticks_blocking and settles only when something fired, returning a bool so the caller re-renders only when state changed.

```mermaid
sequenceDiagram
participant H as Host shell
participant S as shell.rs
participant A as APP cell
H->>S: drive_event
S->>A: borrow mutably
A->>S: ClientCore
S->>H: Ok or error
```

## Resolving programs with orb
Lines: 187-221
These three functions are compiled only when the target is not wasm32. orb_resolve runs the orb resolve command for a path and returns the output as a String, failing if it is not valid UTF-8. orb_resolve_to passes an output path and reads the written file back, so a host can open lazy pages beside it. The private run_orb_resolve reads the ORB_BIN environment variable, falling back to the name orb on the path, builds a std::process::Command with the arguments, and runs it. A failed exit status becomes an error that includes the status and the lossy decoded stderr. On success it returns the raw stdout bytes.

## How the crate uses it
Lines: 221-221
The web shell and the native shell call these functions instead of keeping copies. The app, client_core and registry modules are defined elsewhere in the crate.
