## What this file is for
Lines: 1-90
This file holds the host-facing operations of the orbital-wasm crate, one per C-ABI operation, written as plain Rust functions over JSON strings. The header says the wasm-bindgen Kernel class forwards to these unchanged, so a native test drives exactly the code the JavaScript host calls, and that this layer only marshals data: every decision belongs to orbital_core::embed.

The imports pull the embedded kernel and server types, wire shapes, schema and value types from orbital_core, plus Serialize, HashSet and Mutex. ApiError is an enum with two variants: Marshal carries a message for a document that did not parse, and Entry wraps the core EntryError for a refusal by the kernel. Display is implemented by hand with a match, and From of EntryError lets the question mark operator convert an EntryError into an ApiError automatically.

KernelApi is the main struct. It owns an EmbeddedKernel, a Mutex of the last error string, an Arc of a trace feed, and two Mutexes guarding held values and blobs. Interior mutability through Mutex lets methods that take only a shared reference still change state. Four private helpers follow: to_json serializes into JavaScript-readable JSON, parse is generic over DeserializeOwned and labels any error with what was being parsed, parse_program reads a program document in which repeated parts may be written once with a def key, and side_of parses a protocol side from a string.

Two methods on KernelApi handle references that cross to the host. json serializes an answer while writing each held render value by reference, and held_released lists the ids the kernel has dropped so the host can free them. read_held reads host text with every blob the kernel holds readable by its marker, and blobs_released reports dropped blob ids. The rule ids named in the comments come from the execution semantics document.

```mermaid
flowchart LR
A[Host JSON] --> B[parse]
B --> C[EmbeddedKernel]
C --> D[json]
D --> E[Host JSON]
```

## Construction, dispatch and folding
Lines: 91-342
new parses the resolved schema, builds an EmbeddedKernel, creates a trace feed and installs its observer on the kernel, then returns the struct. The question mark and map_err convert errors to ApiError. record is a generic helper that stores the error text of any failed result in last_error and passes the result on, so every public method wraps its body in it.

Many methods use an immediately invoked closure inside record, written as a closure in parentheses followed by call parentheses. The closure lets the body use the question mark operator and still return one Result, which record then inspects. dispatch checks that the trait has an owning orbital, parses an optional payload with a match guard that treats a missing or empty string as null, calls the embedded dispatch and serializes the response. dispatch_held does the same for a payload the kernel keeps under a ticket.

apply_server_response and fold_in_order apply a server answer. The first parses the response, a set of already delivered pairs and an optional fold base. fold_in_order works in flight order, so an answer is either folded now or queued behind an older flight. A match on FoldProgress converts the core enum into a wire enum, and Box dereferencing with a star moves the fold out. deliver_emit_to_listeners, deliver_origin_emit, next_fold and end_flight complete the flight lifecycle. stateful_leg, reseed_leg and fold_base build the legs a client posts and the base an answer is folded against.

## Frames, configuration, tracing and mounts
Lines: 343-615
dispatch_mount runs a batch of mount seeds, frames_since returns the delta a painter needs, and restore, tick and frame drive state. frame returns an Option, and a match inside it records the first error of a frame. frame_pause, frame_resume and tick_count control the clock. seed_identity and session_identity move the session identity to and from the browser, using Option and transpose to turn an Option of Result into a Result of Option. trait_config, dispatch_mode, get_state and snapshot read the program.

The trace methods set the trace and cost recording on or off, and take recorded items as JSON, either plain or as plain and costed views. A set of switches asks the kernel to record entity state after each hop, effects of each hop, and effect results of each tick for verifiers and debuggers. resolve_rows, seed, remount, enter, leave, mount, boot_mounts, route_mounts, page_circuit, contract_query and unmount manage rows and pages, usually by chaining and_then on a parsed value. register_lazy loads a lazy page's program, and leave_mount closes a page by key. last_error reads the stored error with lock and map, defaulting to an empty string.

## The server role
Lines: 616-900
ServerApi wraps an EmbeddedServer, which runs dispatches that stop at their I/O and go on when the host has answered. new calls with_lazy_source, which takes an optional Arc of a trait object, dyn LazySource, so the kernel can load lazy orbitals through a source the host supplies. record is generic over any error that implements Display. fork and fork_program create a server that keeps the registered program but none of the session.

The rest forwards to the embedded server and uses the Result of String pattern: os_allows and egress_allows check declared grants, set_os_anchors and os_resolve_args place anchored arguments, tls_complete steps a parked TLS operation, and start, resume and next run a request, answer its pending asks and take the next queued one. open_session_stream and close_session_stream manage live streams, resolve_rows and resume_resolve run row queries through a host-answered store, and set_capabilities declares what the host's store honors. mount_client, unmount_client and release_client track which client holds which traits, so mount-scoped ticks fire while any client holds them. relay_tick, set_tick_relay_interval and flush_tick_relay coalesce peer relays, and tick_pass returns the ticks due now by orbital.

## Ticks and language installation
Lines: 901-943
set_stateful tells the server that this host holds the circuit state. declares_ticks, tick_pause, tick_resume and tick_paused control the tick clock. last_error mirrors the kernel version. install_language is a free function, installing the language data a host without node_modules hands over, once before the first kernel is built. It maps a core error to a string that begins with the error code.

## Free helper functions
Lines: 944-1126
os_glob_matches wraps the grant matcher. parse_event_request builds the typed event request that a program dispatch call names, passing a closure that looks up options in a map. event_wires reads a schema and returns its event wires. A group of skin functions wraps the 2D skinning code of orbital-canvas: world matrices, vertex skinning, affine composition, inversion, application and triangle affines, and vertex bounds. Each parses JSON inputs into typed values, calls the canvas function, converts errors to strings and serializes the answer.

PackWire is a private struct with derive Deserialize, and validate_packs turns each wire into a VocabularyPack and returns the kernel's verdict on a set of language packs. tab_url_matches, contract_query_without_program, os_deferring_ops, os_stream_ops and the completion event functions for os, call-service and substrate calls forward to core. expand_fx_layer checks with the matches macro that the dimension is 2d or 3d and that the numbers are finite before expanding an FX layer, and resolve_fx_view, fx_lifecycle and fx_hash01 do the rest of the effect projection.

## Expression evaluation and effect tracing
Lines: 1127-1217
The last group forwards to the kernel's single evaluator over JSON strings, for hosts that bind a render's expressions in one crossing: evaluate_many, resolve_values, evaluate_guards, evaluate_traced and map_listen_payload. scope_rows applies the read policy and a call-site filter to rows, check_mutation_access decides whether a row may be created, updated or deleted, and resolve_row_binding folds a binding term for a row predicate. trace_effects runs a list of effects in order and returns a trace for each, the events raised, the writes made and the row after them. substrate_completion_event completes the list.

The crate root, defined elsewhere, wraps these functions in the Kernel, Server and other wasm-bindgen classes, and native tests call them directly.
