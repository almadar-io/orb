## What this file is for
Lines: 1-5

This file is one impl block on RuntimeKernel, split out of the kernel module so the cascade logic lives in one place. The cascade is what happens after a transition runs: the trait's own emits that it can handle, the listeners elsewhere that react to the event, the repaints of composed children, and the source identity stamped on every emitted event.

The use super::star import pulls in everything the parent kernel module has in scope, which is how the impl block sees RuntimeKernel, CascadeItem, Value and the rest. Those types are defined elsewhere in the kernel module.

## Computing a step's follow-ups
Lines: 6-93

step_followups takes the trait name, the dispatched event, the payload, an optional ProcessEventResult, the direct scopes and a fans_out flag. It returns a StepFollowups struct with three vectors: own, fanned and consumed_emits. Optional results are handled with map_or, which gives a default when the Option is None, so a step with no result still works.

The function first computes the emit source, then, if fans_out is set, collects listener targets for the dispatched event itself. It then walks the effect results with iter and enumerate. Failed effects are skipped, and the if let on Effect::Emit pattern-matches only the emit effects. For each emit it asks whether the trait handles the event from its new state, and whether a host-only listener hears it, in which case a server leg collector is told the effect is delegated. emit_followup then fills own and fanned, and the index of any emit that queued something is recorded in consumed_emits.

Refusal follow-ups are added after that. A step on a keyed row or the singleton gives edges with no per clause the singleton row, as the EXEC-STEP-1a comment says. Finally, repaints from first_repaints are placed in front of own, so re-renders run before the same-trait cascade. The mutable borrows of own and fanned passed into helpers show Rust's exclusive borrowing: only one function holds the vector at a time.

```mermaid
flowchart LR
A[step followups] --> B[collect listener targets]
A --> C[emit followup]
A --> D[refusal followups]
A --> E[first repaints]
C --> B
```

## Repaints and emit follow-ups
Lines: 95-181

first_repaints finds the capture children of a trait from a map behind a read lock and clones what it needs, so the lock is released quickly. It asks embedded_by_effects, defined in the callsite_capture module, which children the arm's effects compose, and builds one CascadeItem per match. The payload is normalized so Null becomes an empty object. A shared visited set, an Arc around a Mutex, travels with every job so the repaint chain can detect loops. Arc is reference counting; cloning it shares one set.

repaint_item builds a CascadeItem with an empty event and a repaint job. emit_followup, which carries an allow for clippy's too_many_arguments lint, pushes the emitter's own item when handled is true and then collects listener targets, stamping the completion flag onto the items just added by slicing from the earlier length.

## Listener config and off-client checks
Lines: 183-241

listener_config returns the config root a listener guard reads. It looks up cached defaults, otherwise builds them with config_defaults_value, caches them behind a write lock and binds the session user forwards. It returns Result with Fault, and the question mark operator passes errors upward.

heard_off_client checks the registry's server listens list with any, a closure-based search, to see whether an orbital the client program leaves out listens to the event. step_emits_off_client and step_owes_host build on it: a step owes the host work when an effect was delegated or an emit only the host hears (EXEC-DIST-2). trait_handles scans a trait's state machine transitions for an arm that matches the event from the state.

## Collecting listener targets and pattern events
Lines: 243-340

collect_listener_targets asks the listener manager for matching listeners, narrows them to local ones, removes browser-run ones and lazily loads each listening trait, logging an error with tracing if loading fails. When any listener has a payload mapping it builds one binding context. For each listener it skips a same-name route back to a direct scope, maps the payload with envelope::mapped_listen_payload or shares the source payload through an Arc, and pushes a CascadeItem with the guard, delivery record and listen key.

pattern_event_props is a recursive function over serde_json::Value that matches on object, array or other. It reads the PATTERN_EVENT_NAME_PROPS table from orbital_core_base to find which props of a pattern name events, with kinds such as event, event-list and event-map. A non-literal name sets the dynamic flag through a mutable reference. The inner closure named name captures dynamic mutably.

## Sealed payloads and emit sources
Lines: 342-450

orbital_of_trait is public and reads the orbital from emit_source. register_sealed_emit_fields runs once at load and builds, for each emit contract, the fields whose declared type is sealed. It writes them into a table with Arc::make_mut, which clones the data only if other holders exist (clone on write).

redact_sealed_payload replaces each sealed field with an object holding the type name, so claims never leave the kernel (EXEC-IDENTITY-2). It decides from the declared table, not from the value. redact_stream_items applies it to stream items, and stamp_emitted_sources completes each emitted event's source with orbital, orbital id, trait id and event id. emit_source builds a BusEventSource from the trait name and the schema homes, locking two registry tables for reading.

```mermaid
sequenceDiagram
participant R as Response
participant K as Kernel
participant T as Registry
R->>K: stamp emitted sources
K->>T: look up trait home
T->>K: orbital and ids
K->>R: source completed
```

## Browser-run traits and the rest of the crate
Lines: 452-489

without_browser_listeners drops listeners that a browser runs itself (EXEC-ENDPOINT-3a). It keeps everything when the environment is client or the kernel runs client traits, otherwise it filters out client-only traits placed on route pages. browser_run_traits returns the same set as a HashSet. is_client_only_in checks the dispatch mode against DispatchMode::HybridClientOnly.

The rest of the kernel calls these methods during dispatch: step processing uses step_followups and its helpers to feed the cascade queue, and responses pass through stamp_emitted_sources before reaching a host. Where those callers live is not in this file.
