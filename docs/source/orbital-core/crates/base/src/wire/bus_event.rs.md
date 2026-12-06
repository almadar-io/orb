## What this file is for and the event source
Lines: 1-75
This file defines the wire types for events on the bus, mirrors of types in a TypeScript file named bus.ts. It sits in the wire module of the base crate, where the shapes exchanged with hosts and clients live. The imports bring in the core Value type and serde's Serialize and Deserialize derives.

BUS_EVENT_SOURCE_FIELDS is a constant array of eleven field names, with the length written in the type, [&str; 11]. A comment says it lists the keys of an @event.source binding, and that the wire struct also carries pendingKey and persistSuccess, which a delivery record value leaves out.

BusEventSource identifies the origin of an emitted event: orbital, trait, event id, transition, tick and a few flags. Every field is an Option<String> or Option<bool>, with serde attributes default and skip_serializing_if = "Option::is_none", so a missing field is accepted on input and omitted on output. rename_all = "camelCase" maps Rust snake_case names to the wire names. The field named trait is a Rust keyword, so it is written with the raw identifier syntax r#trait and renamed with an attribute. The cfg_attr lines add ts_rs derives and type overrides only when the ts-export feature is on, to generate TypeScript types from the same definition. The struct derives Default, so from_trait can build one with a single field set using struct update syntax, ..Default::default(). Comments note that pending_key is stamped by a UI control, persist_success is for a live push host and instance_key belongs to rows addressed by a per listener (EXEC-STEP-1a).

```mermaid
classDiagram
EmittedEvent --> BusEventSource : source
BusEventSource : orbital
BusEventSource : trait
BusEventSource : instanceKey
```

## Emitted events and server effect codes
Lines: 76-118
EmittedEvent is one event a transition's effects emitted, carried back to the client to re-dispatch in order. It has an event name, an optional payload of type Value and an optional source. The payload attribute overrides its TypeScript type to EventPayload.

ServerEffectCode is a Copy enum of failure codes, NotFound, NoRowKey, DuplicateId, Denied and DerivedFailed. serde's rename_all = "kebab-case" gives wire spellings such as not-found. The doc comments say Denied is set only from a typed fact and never from message text, and that DerivedFailed means a derived field could not be computed (EXEC-STEP-8). as_str returns the same spelling as a static string by matching on self, so failure payloads can use the text without going through serde.

## Event name helpers and how the crate uses them
Lines: 119-127
UNMOUNT_EVENT is the event that releases a mounted trait on its host, the twin of a constant in @almadar/core. tick_event_key builds the wire event name for a tick firing by formatting the tick name after a dollar TICK prefix, the twin of a function in the TypeScript runtime.

Hosts and the kernel use these types when sending and receiving events, so each side of the wire agrees on field names and codes. The code that builds and consumes them is defined elsewhere.
