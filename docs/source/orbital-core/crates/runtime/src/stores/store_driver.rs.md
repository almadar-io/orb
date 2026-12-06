## What this file is for
Lines: 1-32
This file maps row asks to events for a store driver. When an entity is bound to a store, a row ask from the kernel becomes one typed verb event for a driver orbital, and the driver's keyed reply becomes the same IoAnswer a host would have given. The header cites EXEC-STORE-4 and says this is mapping only: parking and resuming the asking run belongs to the kernel, defined elsewhere.

The imports bring in IoAnswer and IoRequest from the resumable module, row types from row_query, and base types such as RowQuery, EntityIndex and Value. Then come string constants for the verbs, ROW_READ, ROW_LIST, ROWS_QUERY, ROWS_WRITE and ROWS_ENSURE_INDEXES, and for the replies, ROW_FOUND, ROWS_LISTED, ROWS_PAGE, ROWS_IDS, ROWS_WRITTEN, ROWS_INDEXES_ENSURED, STORE_UNSUPPORTED and STORE_FAILED. REPLY_EVENTS is a fixed-size array of eight of them. A const is a value fixed at compile time and inlined where used.

## Driver verbs and reply errors
Lines: 34-49
DriverVerb is a struct with an event name of type static str, a string that lives for the whole program, and a Value payload. ReplyError is an enum using thiserror. Mismatch says the driver replied with the wrong event for a verb, Malformed carries a decode message, and NotARowAsk covers asks this driver does not answer. The derives include PartialEq, so tests can compare errors directly.

```mermaid
classDiagram
DriverVerb --> Value : payload
ReplyError <|-- Mismatch
ReplyError <|-- Malformed
ReplyError <|-- NotARowAsk
```

## Payload records
Lines: 51-132
Each verb has a private payload struct deriving Serialize: ReadVerb, ListVerb, QueryVerb, WriteVerb and EnsureVerb. They hold borrowed fields, so they carry a lifetime parameter and copy nothing. The serde attribute rename_all camelCase turns entity_type into entityType in the output. skip_serializing_if drops an optional collection, an empty index list or an empty map, so a payload carries a field only when something declares it. Four small structs deriving Deserialize, FoundReply, ListedReply, WrittenReply, UnsupportedReply and FailedReply, describe the reply bodies. FoundReply uses serde default so a missing row reads as none.

The to_value function is generic over any T that implements Serialize. It serializes to serde_json and converts to the runtime Value with from_json_value. The expect calls state the invariant that these fixed records always serialize.

## verb_for
Lines: 134-201
verb_for turns an IoRequest into an optional DriverVerb. It takes the request, a key, and two closures passed as dyn Fn references: collection_of gives the persistent collection an entity declares, and indexes_of gives its declared index paths. Passing closures as trait objects lets the caller decide how to look entities up without this file knowing the schema.

A match on the request handles ReadRow, ListRows, QueryRows and WriteRows. For a write, iterator chains collect a map of collections and a map of indexes over the ops of the batch, and filter_map drops entities that declare none. The collect call picks the BTreeMap type from the struct field it fills. Any other request returns None, and the doc comment says a single-row write reaches a driver as a one-op batch. Indexes travel on each verb because a driver runs on a fresh row and keeps nothing between asks (EXEC-STORE-4 and EXEC-STORE-6).

ensure_verb builds the ROWS_ENSURE_INDEXES verb, and reply_key reads the key from a reply with the question mark operator on Options, which returns None at the first missing step.

## Decoding replies
Lines: 212-297
decode is generic with a higher-ranked bound, T for<'de> Deserialize<'de>, which means T can be built from data of any borrow lifetime, so T owns what it reads. It maps a decode failure to ReplyError Malformed.

answer_for takes the request, a reply event and the payload and returns Result of IoAnswer or ReplyError. It first calls verb_for with dummy closures to learn the expected verb name, or fails with NotARowAsk. Then one match on the pair of request and event picks the answer: STORE_FAILED gives a failed answer for any request, STORE_UNSUPPORTED gives QueryUnsupported or WriteUnsupported, ROW_FOUND gives a Row with null when the row is absent, ROWS_LISTED gives Rows wrapped in Arc, ROWS_PAGE and ROWS_IDS pick on the projection, and ROWS_WRITTEN gives Wrote. A wildcard arm returns Mismatch. The comment cites EXEC-QUEUE-8 and 11: the answer is exactly what a host would give, so the asking step replays unchanged.

failed_answer returns the error-carrying variant that matches the request kind, or None for asks that are not row asks.

```mermaid
sequenceDiagram
participant K as Kernel
participant V as verb_for
participant D as Driver orbital
participant A as answer_for
K->>V: IoRequest
V->>D: DriverVerb event
D-->>A: reply event and payload
A-->>K: IoAnswer
```

## Tests and how the crate uses the file
Lines: 299-564
The tests build a read ask and a guarded delete batch, then check the exact JSON each verb produces: keyed read verbs, collection names beside entityType, index paths on query and write verbs, and no collection or indexes field when nothing is declared. They also check that non-row asks and single-row writes have no verb, that replies become the host's answers, that unsupported and failed keep the host fallbacks, and that a reply for another verb or a malformed one is refused.

The kernel calls verb_for when a store-bound entity asks for rows, delivers the verb to the driver orbital, and calls answer_for with the reply. The spec file named in the header, row-store.lolo, defines the driver side and is not in this file.
