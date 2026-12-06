## What this file is for
Lines: 1-25
This file is the driver for benchmark row R1, which exercises the orbital_kernel C ABI that iOS and Android link. It calls the ABI the way a native host does: every argument is a C string, and every result is a JSON string that the caller parses and then frees. The kernel behind the ABI is the client-role EmbeddedKernel, so a server leg is returned in the wire format rather than run. The header also explains the states field: it is one get_state call per trait of the scenario orbital, and traits the kernel holds no state for are left out, because snapshot reads entity None and so reports every state empty today.

It sits in the benches folder of the orbital-ffi crate as a module of the c_abi_fixtures bench program. It imports Driver, Fixture, Scenario, Session and Step from the sibling scenario_bench module and every public item of kernel_c_api from the crate. CAbiDriver is a unit struct with no fields. HandleSession holds a raw pointer to OrbitalKernelHandle plus the trait names of the orbital. A raw pointer is an address that the compiler does not track for ownership, so the type must free it by hand.

The Drop implementation calls orbital_kernel_destroy in an unsafe block. Drop runs when the value goes out of scope, so the handle is freed even if a step fails. Unsafe code is required to call foreign functions because the compiler cannot check them.

## C string helpers
Lines: 27-46
cstr builds a CString from a str and maps the interior nul error to a message. A CString is an owned, nul-terminated byte string safe to pass to C, and it cannot contain a zero byte inside.

take_json is an unsafe function that takes a result pointer allocated by the library. It rejects null, borrows the text with CStr::from_ptr and to_str, copies it into an owned String, frees the pointer with orbital_kernel_free_string, and only then parses the copy, so the library memory is released on the error path too. It then returns an error if the JSON has an error string, and the value otherwise. The question mark on the text result happens after the free, which keeps the order right.

```mermaid
sequenceDiagram
participant B as Bench driver
participant A as C ABI
B->>A: C string arguments
A-->>B: raw result pointer
B->>A: free_string
B->>B: parse JSON
```

## Opening a session
Lines: 48-83
The Driver implementation sets the associated type Open to HandleSession. An associated type is a type a trait implementation chooses. The open method finds the scenario's orbital in the fixture schema by name, and collects its trait names with filter_map and map, ending in unwrap_or_default so a missing traits array gives an empty list. A missing orbital is an error naming the fixture.

It then converts the schema JSON and a client name bench to C strings and calls orbital_kernel_init inside unsafe. A null handle is reported as an error, and otherwise the handle is wrapped in a HandleSession, which now owns it.

## Dispatching a step
Lines: 85-151
The Session implementation has one method, dispatch. It converts the trait name, event and payload to C strings, using an empty object when the payload is absent. It calls orbital_kernel_dispatch with a null pointer in the third argument and passes the result through take_json with a label made from the trait and event.

Then it builds the states map. For each trait of the orbital it calls orbital_kernel_get_state for the entity named singleton, copies the text out with to_string_lossy, frees the pointer, and inserts it only if non-empty. If the dispatched trait itself has no state, it fails. Next it reads the response from the wire: emittedEvents becomes a list of event and payload objects, using cloned payload or null, and clientEffectsByTrait becomes a list of effects. The returned JSON has trait, event, states, effects and emits, which is the trace step shape the comparison code expects.

```mermaid
flowchart LR
A[CAbiDriver] -->|open| B[HandleSession]
B -->|dispatch| C[kernel_dispatch]
B -->|per trait| D[kernel_get_state]
C --> E[Trace step]
D --> E
```

## How the crate uses it
Lines: 151-151
The main bench file declares this module and passes CAbiDriver to the shared scenario runner, once for criterion and once for the JSON report. The scenario types and the comparison logic are defined in scenario_bench, and the C functions themselves are defined in the crate's kernel_c_api module, neither in this file.
