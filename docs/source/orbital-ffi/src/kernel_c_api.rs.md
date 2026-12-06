## What this file is for
Lines: 1-40
This file exposes the in-app kernel, orbital_core::embed::EmbeddedKernel, as a C ABI for the Swift and Kotlin bridges. The caller holds an opaque handle and exchanges JSON strings. The header makes the design rule plain: this module only marshals C strings, and every decision belongs to the embedded kernel. No compiler runs on a device, so orbital_kernel_init takes an already resolved schema JSON. Every function null-checks its pointer arguments, catches panics with catch_unwind, and reports failure through the handle's own last_error plus a null or empty return, never a process abort.

Two statics hold global state. OUTSTANDING_STRINGS is an AtomicI64 counting strings given to hosts and not yet freed, and INIT_ERROR is a parking_lot Mutex around a String that records why the last init failed, because a failed init has no handle to carry an error.

OrbitalKernelHandle is the opaque struct. It holds the EmbeddedKernel, a Mutex of last_error that is per handle and not thread-local, because a UI thread and a background thread share one handle, and call_lock, an Arc of a RwLock of unit. The comment explains the lock: a dispatch drains a single per-handle collector, so overlapping calls would steal each other's effects. Writers are exclusive and reads share. An RwLock of unit protects no data, it only orders callers.

## String and error helpers
Lines: 42-101
set_error stores a message through the mutex. read_str is an unsafe function that returns an Option of a borrowed str with an unbounded lifetime tick a, None for a null pointer or invalid UTF-8. Its doc comment has a Safety section listing what the caller must guarantee. to_c_string builds a CString and hands ownership to the host through into_raw, bumping the outstanding counter, and returns null if the string has an interior nul. json_error records the message and returns a JSON object with an error key. to_json is generic over T with a Serialize bound and falls back to json_error if serialization fails.

InitError is a private enum with an Argument variant holding a string and an Entry variant wrapping the core crate's EntryError. It implements Display by matching on itself, and a From implementation, so the question mark operator converts an EntryError automatically. The enum exists because the C boundary reports every kind as null while the message still reaches INIT_ERROR.

```mermaid
flowchart LR
A[Rust value] --> B[to_json]
B --> C[to_c_string]
C --> D[Host owns pointer]
D --> E[free_string]
B -->|failure| F[json_error]
```

## Init, language and destroy
Lines: 103-190
orbital_kernel_init is declared pub unsafe extern C with no_mangle, so C code can link to it by that exact name. It installs platform logging, then runs a closure under catch_unwind with AssertUnwindSafe. The closure reads both strings, parses the schema with program_from_json into an OrbitalSchema, builds the EmbeddedKernel, and returns a handle struct. The result has two layers: the outer from catch_unwind and the inner Result from the closure. On success the handle is boxed and leaked with Box::into_raw, so the host owns it. Errors write INIT_ERROR and return null.

orbital_kernel_init_error returns the stored text. orbital_language_install installs the language bundle a device ships, because there is no node_modules to read the operator table from, and returns null on success or an error string. orbital_kernel_destroy takes the pointer back with Box::from_raw and drops it inside catch_unwind, ignoring null.

## Dispatch and server responses
Lines: 192-331
orbital_kernel_dispatch is the main entry. It null-checks the handle, borrows it, and takes the write lock, held in a variable named underscore call so it lives to the end of the function. Inside catch_unwind it reads the trait and event, checks the trait has an owning orbital, and parses the optional payload into a Value, using Null when it is absent or empty. A match guard, Some of s if not empty, selects the parse. The result is a wire value serialized with to_json. The long doc comment gives the JSON shape: the owning orbital, the seed, the response, server legs, the dispatch mode, a snapshot for optimistic rollback, the already delivered pairs and the awaiting list.

orbital_kernel_apply_server_response parses an EventResponse and a list of already delivered pairs into a HashSet and folds the server's answer into the kernel, skipping pairs the client already realized so a live echo does not run twice. orbital_kernel_restore parses a TraitSnapshot and rolls a trait back, returning the repaint owed to bound traits. The match at the end of each function maps the three outcomes, success, an error string and a panic, to JSON, an error object or an error object naming the panic.

```mermaid
sequenceDiagram
participant H as Host
participant C as C ABI
participant K as EmbeddedKernel
H->>C: dispatch trait and event
C->>C: write lock and null checks
C->>K: dispatch
K-->>C: wire value
C-->>H: JSON string
```

## Ticks and frames
Lines: 333-467
orbital_kernel_tick runs one named tick and returns an EventResponse. orbital_kernel_frames_since takes a read lock, because it does not mutate, and returns the frame delta a painter at a given version needs, citing EXEC-DIST-7. orbital_kernel_frame runs one host frame of the native clock: every declared tick whose interval elapsed runs at most once, and the results come back as one envelope with fired ticks, a merged response, dispatches for each tick emit, a count of dropped server effects and errors. It returns null when nothing fired. The doc comment explains that a tick's own server effects have no event to replay under, so they are counted and dropped.

orbital_kernel_frame_pause and orbital_kernel_frame_resume stop and restart the clock, and resume never counts the paused span. orbital_kernel_tick_count returns how many tick pairs the schema declares, converted with i32::try_from and clamped, so a host with zero never starts a frame loop.

## Reads, mounts and housekeeping
Lines: 469-768
orbital_kernel_get_state returns a plain string state, and orbital_kernel_snapshot returns every trait state across all orbitals plus the resolved theme, with ambiguous trait names listed separately and never picked. orbital_kernel_resolve_rows resolves a saved row set reference through the kernel's one resolver. orbital_kernel_set_theme_mode parses light or dark and sets last_error for anything else. orbital_kernel_set_trait_on_screen tells the kernel whether a trait's output is visible, so visible ticks run only then, citing EXEC-TICK-4. orbital_kernel_seed fills the entity cache with rows.

read_traits is a private helper that parses a JSON array of names. orbital_kernel_remount declares a new mount, and orbital_kernel_mount adds traits to the current one. orbital_kernel_last_error returns the stored message, and orbital_kernel_free_string takes back a string with CString::from_raw and decrements the counter. orbital_kernel_outstanding_strings reads the counter for leak checks.

DEBUG_C_SYMBOLS and KERNEL_C_SYMBOLS are constant lists of symbol names kept next to the definitions. The bridge generators and the JNI bridge tests read KERNEL_C_SYMBOLS so they need no hand-typed twin.

## Tests for the first half
Lines: 770-900
The test module starts with a drift test. It reads this file's source with include_str and checks that each listed symbol appears as a function definition. Helpers build two-orbital schemas from fixtures, resolved through crate::resolved_fixture, defined elsewhere in the crate. The first tests check that a dispatch reports the owning orbital for a trait of the second orbital, with a control for the first, that an unknown trait is an error naming the trait, and that a trait declared by two orbitals is reported as ambiguous and never picked. The snapshot test checks that states list every orbital's traits and that ambiguous ones appear under ambiguousTraits and not in states.

## Lifecycle and null-safety tests
Lines: 901-1163
These tests check init and destroy round trips, that null arguments give a null handle, that a dispatch with a null handle returns null, and that an unknown trait gives error JSON and sets last_error. Seeding and snapshot are tested together. Further tests check that the snapshot carries the canvas theme and the motion resolved from the theme tokens and that the canvas theme follows the mode. A rollback test dispatches a bump, restores the earlier snapshot, and checks the bound Hud trait gets repainted with the restored value, with a control that a second identical restore repaints nothing. Null-handle calls to restore and tick are safe, and the theme tests check that an invalid mode sets last_error.

## Remount, apply and routing tests
Lines: 1165-1509
awaiting_on_init_leg reads the awaiting init list from a server leg. The remount tests check that a declared mount shows up in the leg, that without a remount nothing awaits, that a second remount replaces the first, that bad input such as a non-array or a non-string element is rejected while keeping the mount, and that null pointers are safe. The apply tests build a Browse schema with an effect that renders on the Loaded transition and check that the wire carries the applied pair and the render effect, with a variant without effects.

One test, tied to G-CROSS-469 and EXEC-GPU-1, shows that a gpu ask on the embedded mobile kernel answers unsupported and routes to the failure event, because the embedded kernel has no OS host. Another builds two orbitals where one listens to the other and checks the server leg names the listener's own orbital, and that the seed never awaits while the listener does.

## Concurrency tests and how the crate uses the file
Lines: 1511-1565
The last tests use many iterations. A single-threaded run alternates INIT and DELETE dispatches and checks each wire carries its own server leg. The concurrent test passes the handle to two threads as a usize, because a raw pointer is not Send, rebuilds the pointer inside each thread, and runs INIT and DELETE in parallel, asserting no wire lost or swapped its leg. This is the test that justifies the call_lock design.

The rest of the crate uses this file in three ways. The jni_kernel_bridge file forwards every Java symbol to these functions. The golden and frame test modules call them as a native host would. The benchmark driver in the benches folder links the same ABI. The embedded kernel and the schema types are defined in orbital-core, not here.
