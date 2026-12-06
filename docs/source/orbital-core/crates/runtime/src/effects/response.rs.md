## What this file is for
Lines: 1-51

This file holds the wire types for one event dispatch: the request a client sends and the response the kernel sends back. It is described as the Rust mirror of the TypeScript core types, field for field and in camelCase, with every optional or collection field defaulted so a hand-built JSON missing a key still deserializes.

The first function is delivery_record_value. It builds the evaluator value of a delivery record with event, payload and source, and copies only the source fields that are set. A local closure, put_str, captures the source map by mutable borrow and inserts strings when an Option is Some. The static_key macro, defined in the base crate, makes interned map keys. A cfg attribute pulls in the std prelude when the std feature is off.

## Small wire types
Lines: 53-177

TraitFrom is a struct with a trait name, a from state and an optional event. The field named trait is a Rust keyword, so it is written as r#trait with a serde rename; a raw identifier lets a keyword be used as a name.

ClientEffectByTrait pairs a trait name with a ClientEffect, plus optional event, from state, callsite payload and a repaint reason. RepaintReason is a one-variant enum, serialized in kebab-case. ServerEffectKind is a Copy enum naming the server effect kinds. is_not_denied is a helper for skip_serializing_if, so the denied field is written only when true, matching a TypeScript literal type.

ServerEffectResult is the record a server effect reports: its kind, action, entity type, data, success, denied, error, a code, a target and a routed failure event. Many fields use the serde default plus skip_serializing_if pair so absent values stay absent on the wire. RunTick names a trait and a tick. LegResidence is an enum with Browser and Server for where a leg runs; the kernel decides it and hosts only route by it. The cfg_attr lines throughout derive TypeScript types only in tests with the ts-export feature.

## EventRequest and its parser
Lines: 179-290

EventRequest is the client to server dispatch request. It derives Default so callers can build one with struct update syntax. Its fields cover the event, id, payload, target trait, client id, locale, tick, run tick, trait addressing, entity by trait, delivery and dispatch log, mount seeds, unmount list, route, crumb, residence, frames since and a held payload ticket. Every one except the event is optional.

DISPATCH_REQUEST_KEYS is a const array of thirteen string slices, with the length written in the type. dispatch_option_present treats null, empty text, empty object and empty array as absent, using a match on the serde_json value enum.

from_dispatch is the single parse every host shares. It takes a payload and a closure bound as impl Fn from a key to an optional value, builds a JSON map, copies present keys, and refuses a retired viewer option with an error string. It then calls from_json_value and converts the error with map_err, the Result idiom for changing an error type.

```mermaid
flowchart LR
A[option closure] --> B[from_dispatch]
C[payload] --> B
B --> D[JSON map]
D --> E[EventRequest]
```

## Mount seeds and delivery records
Lines: 292-374

MountSeed pairs a trait with a LifecycleEvent. LifecycleEvent is an enum with Init, Load and Mount, each renamed on the wire with serde rename, since Mount is spelled with a dollar sign. parse and as_str convert between the enum and strings with a match; as_str takes self by value because the enum is Copy and returns a static string slice.

DeliveryRecord carries an event, optional payload and a BusEventSource. from_value is the inverse of value: it uses let else with the question mark operator on Option to return None for anything that is not an object with an event. DispatchLog holds the previous events and states of a trait so far in a dispatch that began elsewhere.

## EventResponse
Lines: 376-441

EventResponse is the wire response. Its fields are success, transitioned, a states map, emitted events, optional data keyed by entity, data refs, a frames FrameDelta, client effects by trait, effect results, a guard failure string, rejections, cascade truncation, transitions and an error. One field, fetched_by, is marked serde skip: it is a host-side record that is never sent.

The doc comment shows an example JSON. Most fields use the serde default attribute, so missing keys become empty values, a useful property of the Default trait.

## Rejections and the hop trace
Lines: 443-634

ExternalInputRequest mirrors a request on the outside-client input channel. TransitionRejectionCode is an enum of ten kebab-case codes, such as no-matching-transition, guard-rejected, effect-failed and cascade-capped. TransitionRejection says why a trait or the whole request did not transition, with optional fields for the trait, state, event, guard, error and slot.

HopEffectStatus, HopEffect, TransitionHop and HopObservation describe the trace of executed hops. TransitionHop::of_outcomes calls of_outcomes_with, which chains iterator adapters: filter for executed results, then filter_map where the question mark operator on an Option skips results with no event. A nested and_then builds observed values from the entry, and the question mark inside that closure returns None if entity_after is missing.

HopEffect::of_run is a private helper. It matches the authored effect expression, an SExpression array, and uses split_first to separate the head string from its arguments, then maps the run status enum to the hop status.

```mermaid
classDiagram
TransitionHop --> HopEffect : effects
TransitionHop --> HopObservation : observed
HopEffect --> HopEffectStatus : status
```

## Building responses from outcomes
Lines: 636-1055

append_optional_vec is a small generic function over any T that appends into an Option of Vec, creating the vector with get_or_insert_with only when needed.

The impl block of EventResponse holds the constructors: from_discovery, success, error, refused, refused_request, inbound_only and not_an_external_input. The first falls back to a no-dispatchable-traits rejection when no handler exists, and uses struct update syntax with Default for the rest. client_effects is a view that flattens the optional vector into references.

fold_rerenders appends repaint effects and faults for traits repainted after an entity change. drop_renders_of removes render effects whose trait and slot are in a superseded set, using a boolean vector and a retain closure that pulls from an iterator. from_process_results delegates to the private fold_outcomes, which takes an iterator through impl Iterator with a lifetime a.

fold_outcomes walks every trait outcome in dispatch order. It turns failures and cascade cuts into rejections, records the new state, marks guard_failed only for the seed trait, and sorts each effect result into one of three buckets: client effects, emitted events with a matching server result, or fetched rows into data or row set references. Failed client effects and emits are skipped. Empty collections become None at the end. with_server_effect_results and append_fold merge responses, and from_process_result folds a single outcome using a seed that can never match.

## Helpers and how the crate uses this file
Lines: 1057-1127

dedup_rows_by_id removes duplicate rows with the same id string, using a HashSet and retain, where insert returns false for a repeat. server_effect_result maps an internal EffectResult to the wire ServerEffectResult with a match on the Effect enum, returning None for delegated effects and for kinds with no server form, using a wildcard arm that returns early.

The file ends by re-exporting bus event types from the base crate, with allow unused_imports, and declares the tests module in the sibling tests file. Other parts of the crate, such as the live push file, the kernel and the embed layer, defined elsewhere, build and consume these request and response types.
