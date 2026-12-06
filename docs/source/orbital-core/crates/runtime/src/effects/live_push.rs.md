## What this file is for
Lines: 1-18

This file defines the wire items for the two server push channels, as a Rust mirror of the TypeScript runtime's shapes. StreamItem is one frame of the incremental stream on the events endpoint with stream set to true. LiveBroadcastItem is the payload of the persistent events channel, fanned out to other connected clients.

The imports bring in serde, the bus event types, ClientEffect, EventResponse from the sibling response module, and Value. A cfg attribute pulls in the std prelude when the std feature is off.

## Stream items
Lines: 19-99

StreamErrorData is a one-field struct holding a message. StreamItemPayload is an enum with four variants: Event, Effect, Complete and Error. The serde attribute uses tag and content, an adjacently tagged representation, so the wire reads a type plus a data field, with lowercase variant names. The Complete variant holds a Box of EventResponse, which keeps the enum small by moving the large value to the heap.

StreamItem has a flattened payload and a timestamp in milliseconds. The flatten attribute merges the payload fields into the same object, so timestamp sits beside type and data.

The impl has constructors: event, effect, complete and error, each stamping time with a helper from the base crate. error takes impl Into of String, a generic bound that accepts both str and String. of_outcomes walks slices of pairs of trait name and result and builds items: a client effect when ClientEffect can be derived from the effect result, otherwise an Emit effect becomes an event item. It uses if let and else if let to match enum shapes, and borrowing throughout.

```mermaid
classDiagram
StreamItem --> StreamItemPayload : payload
StreamItemPayload <|-- Event
StreamItemPayload <|-- Effect
StreamItemPayload <|-- Complete
StreamItemPayload <|-- Error
```

## LiveTarget and the broadcast types
Lines: 101-146

LiveTarget is a Copy enum with Peers and Origin. Peers means every other connection whose viewer may read the row, and Origin means only the connection of the request that made the item. Default is derived with the default attribute on Peers. A private method is_peers exists so serde can skip serializing the default value through skip_serializing_if.

LiveBroadcastItem holds the event name, an optional payload, the source, the origin client id, the target and an optional dispatch. HostDispatch holds the orbital name, a request Value and a boxed EventResponse, for dispatches the host ran on its own.

## Constructors and delivery rule
Lines: 148-251

program_wide turns emitted events into peer items, using map and collect over an iterator, with unwrap_or_default for a missing source. program_wide_completion calls it and, when a client asked, also builds Origin copies with struct update syntax, the dot dot item clone form, then chains the two vectors. The let else form returns early when no client id is given.

persisted filters emitted events with filter_map and the question mark operator inside the closure, keeping only those whose source has persist_success set to true and clearing that flag. dispatched builds a request value map by hand and wraps the response in a HostDispatch targeted at Origin. call_message makes an Origin item for a running call.

delivered_to decides delivery. It takes an FnOnce closure called readable, a bound meaning the closure is called at most once. Origin items go only to the matching client id. Peers items skip their own origin and otherwise ask readable.

```mermaid
sequenceDiagram
Host->>LiveBroadcastItem: delivered_to
LiveBroadcastItem->>LiveBroadcastItem: check target
LiveBroadcastItem->>Host: readable closure
Host-->>LiveBroadcastItem: bool
```

## Tests and use
Lines: 253-383

The test module builds items with small helpers and checks the delivery rules: a program-wide completion reaches the asker once and a peer too, an Origin item is not read-filtered, a Peers item skips its own connection and obeys read policy, and a dispatch serializes with the expected camelCase fields. Other tests check the JSON shape of stream items and a round trip.

The transport and the embed layer defined elsewhere in the crate consume these items; this file only defines them and the routing rule.
