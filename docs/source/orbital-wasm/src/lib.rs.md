## What this file is for
Lines: 1-72
This is the root of the orbital-wasm crate. It exposes orbital_core::embed to JavaScript hosts through wasm-bindgen. The header says it only marshals data and every decision belongs to the embedded kernel. The api module holds the host-facing operations as plain functions, the Kernel class here is its wasm-bindgen face, and a failed operation throws a JavaScript Error carrying the message that the C ABI puts in last_error.

The module list declares api, credentials, gpu and stored as public modules, and canvas3d and scene_canvas only when compiling for wasm32, using the cfg attribute for conditional compilation. An extern C block with wasm_bindgen declares one JavaScript function, console.error, so Rust can call it. On wasm32 a global_allocator static installs a counting allocator that wraps the system one, so the kernel can report allocation cost. The start function marked with wasm_bindgen(start) runs on load: it installs a panic hook that sends panic messages to console.error, which turns Rust panics into visible log lines.

BrowserMeter holds a JavaScript function and a value, and implements the core CostMeter trait: now_ns calls performance.now and converts milliseconds to nanoseconds, and allocations reads the thread counters. The two unsafe impl lines for Send and Sync are justified in comments, since a wasm kernel runs on one thread and the meter never leaves it. browser_meter reads performance and its now function through js_sys Reflect and returns an Option of an Arc of a trait object, so a page without performance.now reports no cost. The helper js converts any Display error into a JsError.

## The Kernel class and GPU draining
Lines: 73-125
Kernel is a wasm-bindgen struct with an Rc of KernelApi, a RefCell holding an optional pair of the GPU host and a completion function, and a shared Cell flag that says whether a drain is running. Rc, RefCell and Cell are single-threaded tools for shared ownership and interior mutability, which fit the one-threaded browser.

pump starts answering held gpu asks one at a time unless a drain is already running. It uses a let else statement to return early when no answerer is installed, sets the flag and starts an async task with spawn_local. pumped is a small generic wrapper that calls pump and returns the value it was given, so most methods end by pumping. drain_client_gpu is an async function: while the kernel hands over an ask it awaits the GPU answer, asks the kernel for the completion, serializes it, calls the JavaScript callback and on failure drops the held payload and logs. Finally it clears the flag.

```mermaid
sequenceDiagram
Host->>Kernel: dispatch
Kernel->>Kernel: pump
Kernel->>GpuHost: answer_async
GpuHost->>Host: onCompletion
```

## The Kernel methods
Lines: 126-556
The impl block exposes the Kernel to JavaScript. The constructor takes the program as bytes and a client id, decodes UTF-8, builds a KernelApi, installs the browser cost meter on wasm32 inside inspect, and wraps it. Conditional attributes inside the closure choose different statements per target. Methods follow the same shape as KernelApi: registerLazy, leaveMount, installGpu, dispatchHeld, dropHeldPayload, dispatch, applyServerResponse, the flight methods, the released id lists, frames, legs, mounts, ticks, identity, configuration, trace switches, row resolution, mounts and unmounts, and lastError.

The js_name attribute gives each method its camel case name in JavaScript. Numbers cross as f64 because JavaScript numbers are doubles, so ids are cast to u64 or converted by flight_id, which refuses anything that is not a finite whole number within the safe integer range. Optional text arrives as Option of String and is borrowed with as_deref. Methods that can start GPU work wrap their result in pumped. Errors are converted with map_err and the js helper.

## The Server class and GPU answering
Lines: 557-700
Server is a wasm-bindgen struct with an Rc of ServerApi and a RefCell holding an optional GPU host. The private constructor Server::of holds gpu asks when an answerer is given. answer_held is an async function that takes a held ask by ticket. If it is missing, it answers with an os error. If the ask defers its completion and has a key and a call site, it runs the answer in a background task and returns ServiceDeferred, while the completion goes to the callback. Otherwise it awaits the answer and returns GpuHeld with a new ticket. flight_id validates numeric ids.

The Server impl has the constructor, fork and forkProgram, installGpu, and answerGpu, which converts a future into a JavaScript Promise with future_to_promise. dropHeldPayload, osAllows, egressAllows and setOsAnchors forward to the api module.

## Remaining Server methods
Lines: 701-900
The rest of the Server methods are thin forwards: osResolveArgs, tlsComplete, start, resume, next, holdsLane, session streams, liveItemDelivered, dispatchStream, resolveRows and resumeResolve, abandon, inFlight, getState, bootMounts, browserRuns, browserCompletionPayload, clientView, routeMounts, pageCircuit, contractQuery, setManagedProgram, mount and remount, setCapabilities, the client mount calls and the tick relay methods. inFlight uses u32::try_from with a fallback to the maximum, so an oversized count never wraps. setTickRelayInterval clamps negative numbers to zero before casting.

## Server ticks and the credential vault
Lines: 901-1069
setStateful, declaresTicks, the tick pause and resume methods and lastError finish the Server. CredentialVault wraps credentials::VaultApi. The getter attribute makes enabled a JavaScript property. Its methods load, resolve, label, snapshotEnv, entries, listing, set, replace, persist, remove, rotate, connectBegin, refreshBegin, connectFinish, connectAbandon and takeWrites forward to the vault and convert errors. load casts the count to u32.

## Free functions
Lines: 1070-1300
Free functions marked with wasm_bindgen are exported by name: installLanguage, osGlobMatches, the FX functions, the skin functions, parseEventRequest, which converts the JSON string into a JavaScript object with js_sys JSON parse, validatePacks, eventWires, tabUrlMatches, contractQueryWithoutProgram, the os operation lists and completion events, callCompletionEvent, and isPublicAddress, which parses an IP and calls a core function. The evaluation functions evaluateMany, resolveValues, evaluateGuards, evaluateTraced, traceEffects, mapListenPayload, scopeRows, checkMutationAccess, resolveRowBinding and substrateCompletionEvent let a host cross into the kernel once per render.

## Re-exports and MemoryStore
Lines: 1301-1375
Three pub use lines re-export core types so native hosts can name them. MemoryStore derives Default and wraps MemoryStoreApi, an in-memory row store from core. Its methods getById, list, create, update, delete, queryPage, queryIds, writeWhere, writeBatch, queryCapabilities, writeCapabilities, snapshot, bindCollection and clear forward to it. The generated glue file for this crate is what the instance-factory script rewrites.
