## What this file is for
Lines: 1-64
This file is the root module of the runtime kernel inside the runtime crate. Its header calls it the canonical runtime lifecycle for Orbital applications. The kernel registers schemas, resolves traits, processes events, runs effects and wires listeners, and the client and server shells wrap it and supply their own entity sources and handlers. The file does not contain the dispatch logic itself. It defines the kernel's data types, builds one in assemble, and declares dozens of child modules, such as dispatch, cascade, registration and ticks, where the methods live.

The top is a long list of use declarations. They pull in the entity access policies, the row query machinery, the resumable IoPort, the effect executor, the evaluator and state machine manager from orbital_core_eval, and the shared value types from orbital_core_base. The first line below the imports in the file is a cfg attribute that brings in the std prelude when the std feature is off, which keeps the module usable in a no-std build.

## Error types
Lines: 65-118
RANDOM_BYTES_MAX caps a random-bytes request. EntryError is the error a shell entry constructor returns when it refuses a program. It derives Debug and uses the thiserror crate, so each variant carries an error attribute giving its message. Variants wrap other errors with the source attribute, so the underlying cause is kept for error chains. KernelError is the error returned by kernel methods: trait not found, internal, an invalid payload, a lane held by a parked dispatch, an unresolved program without a type-contract stamp, a lazy orbital load failure, and language data errors. The from attribute on the last variant generates a From conversion, so the question mark operator turns a LanguageDataError into a KernelError automatically.

## Child modules and cascade limits
Lines: 120-194
The module declarations show the visibility choices: pub for what hosts use, pub(crate) for what the crate shares, and private for the rest. The pub use lines re-export a few items, such as GuestSession and LaneTurn, as the kernel's public API. Two constants bound the work of one dispatch: CROSS_TRAIT_CASCADE_CAP is a circuit breaker on one dispatch's cross-trait worklist, and CROSS_TRAIT_DISPATCH_CAP is the hard bound on all deliveries in a dispatch.

CascadeItem is one queued delivery. It carries the target trait and event, the payload in an Arc so the targets of one fan-out share it, a lazily computed digest in an Arc of OnceLock, the delivery record, an optional listen guard expression, flags for whether it fans out and whether it is a completion, an optional repaint job, an optional per clause key and a row. The method payload_digest uses get_or_init so the digest is computed once and shared. ListenKey and RepaintJob are small helper structs that derive Clone and hold Arcs.

```mermaid
flowchart LR
A[CascadeItem] --> B[ListenKey]
A --> C[RepaintJob]
A --> D[payload Arc]
```

## Sessions and mount lifecycle
Lines: 196-331
Sessions groups the tables that say in which session a dispatch runs and who that session is. Most fields are Arc RwLock HashMap values, keyed by a thread key or a session name, and share state across forks. The comments tie each field to numbered rules, such as EXEC-DIST-9 and EXEC-IDENTITY-1.

MountLifecycle holds which traits are awaiting their lifecycle event and which deliveries are held for them. It derives Default. holds says whether an item must wait, hold stores it, sync adjusts the set when a server follows a client's mount and returns the released items, and release_after returns held deliveries once a trait's lifecycle event runs. Returning owned Vecs hands ownership of the released items to the caller. take_awaiting_sidecar and with_awaiting_sidecar are inverse functions that remove and restore an _awaitingInit field in a payload object. listen_guard_passes builds a binding context, applies the dispatch view and evaluates the guard, treating any error as false with a matches macro.

## Step scope, presentation and registry
Lines: 333-445
StepScope holds what the in-flight dispatch and its running step hold: the single now stamp, the viewer locale, the trait and frame call sites are stamped with, let scopes of render effects, staged identity and theme changes, a staged copy of the mem table and the queue directives. The pattern repeated here is a staged change that is applied when a step commits and dropped when it suspends or fails, so a replayed step starts from the same state as the first attempt.

Presentation holds the theme presets, the light or dark mode as an Option and the root nav entries. Registry is the largest table of programs. Most fields are an Arc RwLock around an Arc of a HashMap. The outer lock lets a registration replace the whole inner Arc cheaply, and readers that cloned the inner Arc keep a consistent view. That is why a comment says a registration replaces the entry and never mutates it. The fields cover schemas, trait homes, trait definitions, entity definitions and defaults, access policies, an embed index and several caches rebuilt on registration.

## Grants and the kernel struct
Lines: 447-612
Grants holds the egress origins, the per-orbital OS grant table, managed credentials and the denial log. RuntimeKernel is the central struct. It is made of the grouped parts grants, registry, presentation and step, plus the config, the state machine manager, the effect executor, the event bus, the listener manager, the entity source and the IoPort. The IoPort is described as the door every read, write, service call and substrate operator goes through.

Below those are many flags held as atomics, such as host_fans_out and stateful, and many Arc RwLock tables for sessions, views, frames, deferred asks, guests, the dispatch lane, deadlines, the owner pool and the mem and gpu state. A cfg attribute adds a TLS field only with the wire-drivers feature. The Debug implementation is written by hand with debug_struct, listing only some fields, because most of the fields have no Debug implementation or would print too much.

## Result and helper types
Lines: 614-744
ClientDispatch is the result of a dispatch in a client-role kernel: the response, the server legs to post, every delivery executed, the seed, the dispatch mode, an optional rollback snapshot and the awaiting traits. ProvisionalCommit records a step committed while its effects await host I/O. StatefulLeg and AwaitingTrait follow, and AwaitingTrait derives Serialize with a rename attribute so its field is called trait on the wire. Rerender, TickDispatch and TickEmit describe repaints and ticks. StepFollowups and LegSeed hold what the processing of a step queues next and what a server leg needs; LegSeed has a lifetime parameter because it borrows strings and slices from its caller. TraitSnapshot derives Serialize and Deserialize with camelCase renaming, because it crosses the C ABI boundary as JSON.

```mermaid
classDiagram
ClientDispatch --> EventResponse : response
ClientDispatch --> TraitSnapshot : snapshot
ClientDispatch --> AwaitingTrait : awaiting
TickDispatch --> TickEmit : emits
TickEmit --> ClientDispatch : dispatch
```

## Building a kernel
Lines: 745-988
RuntimeKernel::new calls assemble with no parent. owner_kernel calls assemble with the current kernel as the parent, producing an owner kernel with its own lane, step scope, journal and executor but sharing the program and instance tables. assemble defines an inner generic function named share. It takes an optional parent, a function that picks a field, and a constructor for a fresh value, and returns the parent's Arc when there is a parent and a fresh Arc otherwise. The bound T: ?Sized allows it to share trait objects too.

assemble then builds the pieces in order: the event bus, state manager, policies and session map, the IoPort, the entity source handler, and the effect executor through a consuming builder with trait modes, fetch and persistence handlers and policies. Optional delegate, service and substrate handlers are attached with if conditions. Finally the struct literal is built. Almost every field uses share, so an owner kernel sees the parent's tables, while per-step state, such as the lane and the step scope, is created fresh. Atomic flags are copied from the parent's value at that moment. If there is a parent, its kernel grants are copied across.

## Kernel setters and readers
Lines: 990-1191
The first methods in the impl block are flush_row_writes, which tells the render store which entity types were written, and resolve_rows, which enters the lane, finds the session's viewer and resolves a row-set reference with read access applied. Then a run of simple setters and getters follow: set_host_fans_out, set_dispatch_observer, set_record_entity_after, set_hop_effects, set_cost_meter, set_log_tags and seed_draws, which hashes a seed with sha2 to make deterministic draws. Atomics use Relaxed ordering for these flags, since no other data depends on them.

The cost functions use a thread-local COST_SCOPE counter. cost_begin returns a reading only when a scope is open and a meter exists. held_bytes and held_into walk the tables and add up their sizes in a HeldBytes accumulator, which counts shared allocations once, and then return a HeldTables value. stats, event_bus, attach_self, the query and write capability setters, entity_source, effect_executor, wait_for_parked_key and config follow. attach_self takes self as Arc<Self> and stores a weak reference, so a kernel can step itself without an ownership cycle. The capability setters skip entities that a store driver binds, since the driver's declaration wins.

## Free helper functions
Lines: 1193-1390
The next functions are private helpers. render_sources and scope_at pick the render-ui effects out of a result list with their let scopes. scoped uses Cow so a binding context is borrowed when there is no scope and cloned only when one must be added. state_render_sources finds the transition entering a state and parses its effects. dispatch_log_of builds the dispatch memory a leg carries, and returns None when the trait never reads it. browser_data_effect asks a residence rule whether an effect needs the server.

PendingSets keeps a transition's set writes and an entity view in step, so a later read in the same transition sees earlier writes. Its apply method again returns a Cow. field_default turns a declared default expression into a value, decoding a bytes field's base64 text into bytes. declared_defaults builds one object of defaults, or Null. app_nav_items builds the @pages list from a schema, and merge_nav_items merges lists, dropping an entry whose path is already listed through the insert method of a HashSet, whose return value says if it was new.

## Module list and tests
Lines: 1392-1559
The rest of the file declares the other child modules and their re-exports. The list includes source_handler, registration, dispatch, ticks, client_leg, frames, cascade, step_effects, host_effects, repaint, session_life, identity_session, mem_table, gpu_call, owners, page_circuit and more. A group of use declarations makes siblings available under short names, and several glob imports bring child items into scope. Many modules are declared with cfg test and hold the kernel's unit tests, each with a comment naming what it covers.

The kernel_local macro defines the COST_SCOPE thread-local cell. HeldTables is a plain Copy struct of four byte counts. CostScope is a unit struct whose enter increments the thread-local depth and whose Drop implementation decrements it, so scopes nest and close in order. The rest of the crate, and the shells that wrap it, use RuntimeKernel through the methods defined in the child modules declared here.
