## What the file is for
Lines: 1-53
This file is the whole library of the Node bridge: the kernel as a native Node add-on. Its doc comment says every export is the orbital-wasm host API under the name the wasm module gives it, so a host can load either one behind the same ports, and that the file only marshals: every decision is made in orbital_core::embed. Marshalling means turning JavaScript values into Rust ones and back, and nothing else.

The imports bring in napi, the Rust toolkit for Node add-ons, with its threadsafe function type that lets another thread call back into JavaScript, the Env and JsFunction types and the napi macro. They also bring the kernel types for OS operations, grants, completions and call sites from orbital_core, and the api module and the Server handle and Slot types from orbital_wasm. Two helpers follow. js turns anything that can be displayed into a napi Error, so every fallible call can end with map_err of js. flight_id turns a JavaScript number, which is always a float, into a u64, and refuses a value that is not finite, is negative, has a fraction or is above the largest integer JavaScript represents exactly.

DirLazySource implements the LazySource trait of orbital_wasm. It reads a lazy orbital file from a folder, parses it as an OrbitalSchema with serde_json and returns it. The comment calls it raw file reads with no decisions.

```mermaid
flowchart LR
A[JavaScript call] --> B[napi export]
B --> C[orbital wasm api]
C --> D[kernel]
```

## The Server class
Lines: 54-250
Server is a struct marked with the napi attribute, which makes it a JavaScript class. It holds one field, api, a Slot of ServerHandle. A Slot is defined in orbital_wasm and from its use here holds a value that can be taken out, which is what free does, and get returns an error once it is taken. The constructor takes the resolved program as JSON text and an optional lazy folder. With a folder the server is created with plain_lazy and a shared Arc of DirLazySource, and the comment says the kernel loads each lazy file on the first dispatch that reaches it, under the rule EXEC-LOAD-2. Without a folder it uses plain.

Then come methods that all follow one pattern: take string arguments, get the handle, call the matching method and map the error. fork makes a server with the same program and no session, fork_program replaces the program. os_allows, egress_allows, set_os_anchors and os_resolve_args ask about permission to use the operating system. start begins a request and returns JSON, resume continues a flight with replies, next pulls the next item, and abandon, holds_lane and in_flight manage flights. open_session_stream and close_session_stream and resolve_rows deal with live streams and row reads.

```mermaid
stateDiagram-v2
[*] --> Created : new
Created --> Running : start
Running --> Running : resume
Running --> Done : free
Done --> [*]
```

## Mounting, ticks and contract
Lines: 251-460
The rest of the Server class continues the pattern. get_state reads the state of a trait for an entity. set_managed_program, mount, boot_mounts, route_mounts, page_circuit, remount, mount_client, unmount_client and release_client control which traits are running for which client or route. contract_query answers a question about the program as JSON, and set_capabilities tells the kernel what a store can do. relay_tick, set_tick_relay_interval and flush_tick_relay handle forwarded ticks. declares_ticks, tick_pass, tick_pause, tick_resume and tick_paused drive the timers; the numeric arguments use max with zero before conversion to u64, which makes a negative number become zero. set_stateful and last_error complete the list.

Almost every method returns a String of JSON, because the arguments and the answers cross the boundary as text, and the types are parsed on the TypeScript side with schemas such as those in the access contract file.

```mermaid
flowchart LR
A[mount] --> D[Traits running]
B[tick pass] --> D
C[contract query] --> E[JSON answer]
```

## Completions and the OS host
Lines: 461-657
Completion is a type alias for a tuple of three strings. settled_json turns a result of a Value or an OsError into the Settled form and then into JavaScript readable JSON, with a fallback JSON error if that conversion fails. JsSink wraps a ThreadsafeFunction, which can be called from any thread without blocking, and implements OsCompletionSink: complete, message and ended each call tell with the key, a kind word and a JSON string. The comment says the host owns the call site of each key and what it fires.

anchors_of reads the anchors JSON: optional paths for home, start, the executable folder and the executable, and an env object whose values must be text, with the error message naming the offending name. OsAnchors is filled with struct update syntax, which takes the remaining fields from default.

OsHost is a second class. Its constructor builds the thread safe function from the JavaScript callback with a closure that creates three strings, calls unref so the pending function does not keep Node alive, creates OsHandles with the anchors, and sets the sink. answer and answer_keyed build an IoRequest with os_request, which looks up the operation by name and parses the arguments with parse_deep_json, and call the private ask. ask gets the grants of the orbital from the server, builds a KernelOsHost and calls answer_os. The result is the settled JSON, the text deferred true when the work completes later through the callback, or an error for any other answer. cancel and close drop completions and handles.

```mermaid
sequenceDiagram
participant J as JavaScript
participant O as OsHost
participant K as answer os
J->>O: answer keyed
O->>K: request and grants
K-->>O: settled or deferred
O-->>J: JSON text
```

## Free functions
Lines: 658-873
The functions here are exports that need no server. install_language installs a language bundle, os_glob_matches compares a glob to a path, and parse_event_request returns a typed object: it calls the kernel to produce JSON text, then calls the JavaScript JSON.parse function through the Env, using ts_return_type in the attribute to tell the generated declaration file that the result type is EventRequest. event_wires returns the emitter to listener table of a program.

A group of skin functions compute bone matrices and vertices, compose, invert and apply affine transforms, and bounds. validate_packs throws the refusal that names each pack, section and word. Then come tab_url_matches, contract_query_without_program, the lists of deferring and stream OS operations, completion event builders for OS, call and substrate completions, the three fx functions for layers, views and lifecycle, and fx_hash01. The evaluator group has evaluate_many, resolve_values, evaluate_guards, evaluate_traced, trace_effects and map_listen_payload. The access group has scope_rows, check_mutation_access and resolve_row_binding, which the TypeScript kernel row access file calls. Each one forwards to the same name in the api module and maps the error.

```mermaid
flowchart LR
A[Free functions] --> B[Evaluation]
A --> C[Row access]
A --> D[Skin and fx]
A --> E[Completion events]
```

## The memory store and use in the package
Lines: 874-951
The last item is MemoryStore, a class wrapping MemoryStoreApi from orbital_wasm. The derive Default is combined with napi, and the constructor calls the api constructor. Its methods are one line wrappers: get_by_id, list, create, update, delete, query_page, query_ids, write_where, write_batch, query_capabilities, write_capabilities, snapshot, bind_collection and clear. The ones that cannot fail, bind_collection and clear, return nothing. The store holds rows in memory, and its capability methods tell the kernel what queries and writes it can answer.

In the package, build.rs makes the library loadable as an add-on and the TypeScript side loads it and sees the same names as the wasm module. The meaning of each call is defined elsewhere, in orbital_core and orbital_wasm.

```mermaid
classDiagram
MemoryStore <|-- MemoryStoreApi
Server <|-- ServerHandle
```
