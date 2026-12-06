## What this file is for
Lines: 1-26
This file holds the core types of the event bus: the subscription id, the event and the filter. It sits in the events module of orbital-core's base crate and is used by both the sync and async buses.

The imports are the Value and ValueMap types from the crate's value module and serde's Serialize and Deserialize. SubscriptionId is a tuple struct, also called a newtype, wrapping a u64 with a public field. It derives Debug, Clone, Copy, PartialEq, Eq and Hash, so ids can be copied and used as HashMap keys. A newtype stops a plain number from being mixed up with another number by mistake. new builds one and a Display implementation prints it as sub_ followed by the number.

## The Event type
Lines: 27-130
Event is a struct with a name, a payload Value, optional source and target strings, a timestamp in milliseconds and a ValueMap of metadata. It derives Serialize and Deserialize, so it can cross a wire.

The constructors all return Self. new sets only a name and payload, with a timestamp from time_util::now_millis. with_source adds a source. namespaced builds the name with format! as trait name, dot, event name and uses the trait name as the source. to and with_metadata take self by value, change a field and return self, a builder style where each call consumes the old value and returns the changed one. The metadata key is converted with into, because ValueMap is defined elsewhere with its own key type.

namespace returns Option<&str> from the text before the first dot with split and next. local_name takes the last piece with next_back and falls back to the whole name. matches_pattern implements three pattern kinds. A single star matches everything. A pattern ending in dot star is split with strip_suffix, and the event matches when its name starts with the namespace and the next character is a dot, compared through get on a byte range, which returns an Option and avoids panicking on a bad boundary. Otherwise the names must be equal.

```mermaid
classDiagram
Event --> Value : payload
Event --> ValueMap : metadata
Event --> SubscriptionId : used with
```

## EventFilter
Lines: 131-212
EventFilter is an enum with four variants: Exact with a name, Namespace with a namespace, All, and Any holding a Vec of filters. Because Any holds filters inside, the enum is recursive, and the Vec gives it a fixed size through heap storage.

The constructors exact, namespace, all and any build the variants. matches uses a match on self. Exact compares names, Namespace repeats the starts_with plus dot check, All is true, and Any calls matches on each inner filter through iter and any, a recursive call. to_pattern turns a filter back into text, joining the pieces of Any with a bar.

Two From implementations convert text into a filter. From a &str, a single star gives All, a trailing dot star gives Namespace and anything else gives Exact. From String calls the &str version. Implementing From also gives callers the matching into method, which is how EventFilter::from and a pattern into are used in the bus files.

```mermaid
flowchart LR
A[pattern text] --> B[From str]
B -->|star| C[All]
B -->|dot star| D[Namespace]
B -->|other| E[Exact]
```

## Tests and how the crate uses the file
Lines: 213-274
The tests check event creation, that a namespaced event has the right name, source, namespace and local name, pattern matching for exact, namespace and global patterns, the filter constructors, and that From picks the right variant for each pattern shape.

The rest of the crate uses these types through the bus files, which import Event, EventFilter and SubscriptionId from here, and through the events module root, which re-exports them. Other callers are defined elsewhere.
