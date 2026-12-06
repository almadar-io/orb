## What this file is for
Lines: 1-35
This is a test-only module of the orbital-ffi crate that pins the wire output of the kernel C ABI. Each script under tests/fixtures/embed/scripts drives every orbital_kernel operation, and the outputs must equal the matching file under tests/fixtures/embed/golden. The header says the orbital-core embed_session test replays the same scripts through its own EmbeddedKernel against the same goldens, so the Rust API and the C ABI are held to one set of expected answers. Setting ORB_UPDATE_EMBED_GOLDEN to 1 rewrites the goldens.

The helpers are small. embed_dir builds a path from CARGO_MANIFEST_DIR, read at compile time through env!. cstr makes a CString. opt_cstr turns an optional JSON string into an optional CString with and_then and map. opt_ptr turns that into a const char pointer, null when absent, using map_or. The take function is unsafe: it returns Null for a null pointer, copies the text out, frees the library's string and parses JSON, falling back to a plain JSON string when the text is not JSON.

## Running one step
Lines: 37-138
run_step takes a kernel handle and one step object from a script and performs the operation named by its op field. Two closures are defined first: s reads a required string key and panics with the key and step if missing, and json_arg turns a key's value into JSON text. A match on the op string then covers the ABI: dispatch, apply, restore, tick, frame, framePause, frameResume, tickCount, getState, snapshot, setThemeMode, seed, remount, mount and lastError. Each arm builds the C strings it needs, calls the matching orbital_kernel function, and either returns its JSON through take or returns Null for calls that give nothing back. An unknown op panics.

Matching on string values with a wildcard arm that binds the name as other is how the code reports unsupported ops with a clear message. The C strings are held in local variables so their pointers stay valid during the call.

```mermaid
flowchart LR
A[Script step] --> B[run_step]
B --> C[orbital_kernel call]
C --> D[take JSON]
D --> E[Output value]
```

## Running a script
Lines: 140-153
run_script resolves the schema named by the script through crate::resolved_fixture, which is defined elsewhere in the crate, and reads the client id. Inside unsafe it calls orbital_kernel_init, asserts the handle is not null, runs every step collecting outputs into a vector, and destroys the handle. The result is the list of outputs for that script.

## The golden test
Lines: 155-207
every_script_matches_its_golden reads the update variable, lists and sorts the script files, and asserts there is at least one. For each script it parses it, runs it and builds an array of outputs. In update mode it writes the outputs pretty-printed to the golden path, creating the folder first, and moves on. Otherwise it reads the golden, with a panic message that tells how to record it, and compares step by step with zip and enumerate, so a failure names the file, the step number and the step JSON. It finally checks the lengths are equal, so a missing or extra output also fails.

## The control test
Lines: 209-223
control_a_changed_step_breaks_the_golden proves that the golden check can fail. It loads the rollback script and its golden, clones the script, and changes the event of the third step to INIT. The altered run must differ from the golden, and the original must still equal it. The name begins with control, a convention in this codebase for tests that show a check is not vacuous.

How the rest of the crate uses it: this module is compiled only under test and calls the public C functions defined in kernel_c_api, so it is a client of that file's ABI exactly like a mobile host.

```mermaid
sequenceDiagram
participant T as Golden test
participant S as Script
participant K as Kernel C ABI
participant G as Golden file
T->>S: read steps
T->>K: run each step
K-->>T: JSON output
T->>G: compare or rewrite
```
