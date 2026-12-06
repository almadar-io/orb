## What this file is for
Lines: 1-37
This file is the async event bus of orbital-core's base crate. It uses Tokio broadcast channels and, as the header says, exists only with the async feature. Nearly every item carries the attribute cfg(feature = "async"), so the code is compiled only when the feature is on. The file ends with a stub for when it is off.

The imports are the broadcast module, the Event, EventFilter and SubscriptionId types from the sibling types module, the crate's RwLock, a HashMap, an atomic counter and Arc. DEFAULT_CHANNEL_CAPACITY is 256, the number of events a broadcast channel keeps before slow receivers lose old ones.

AsyncEventBus holds three fields: an AtomicU64 counter for subscription ids, a broadcast Sender of Event for all events, and an RwLock around a HashMap from SubscriptionId to a pair of an EventFilter and its own Sender. An atomic integer lets several threads take unique numbers without a lock, and a read-write lock allows many readers or one writer.

```mermaid
classDiagram
AsyncEventBus --> Event : sender
AsyncEventBus --> EventFilter : filtered senders
AsyncEventBus --> SubscriptionId : keys
```

## Construction and subscribing
Lines: 38-105
Default is implemented by calling new. new calls with_capacity with the default, and with_capacity creates the main channel with broadcast::channel, keeping only the sender and dropping the first receiver with an underscore pattern. A receiver can be made later from the sender.

generate_id uses fetch_add with SeqCst ordering, the strongest atomic ordering, to give the next number. subscribe returns a new Receiver of the main channel. subscribe_filtered makes a filter from a pattern string with EventFilter::from, creates a fresh channel, stores the filter and sender in the map under a write lock, and returns the id and the receiver. subscribe_with_filter does the same with a filter value the caller built. unsubscribe removes the entry and returns whether it existed, using the fact that remove returns an Option.

## Emitting and counts
Lines: 106-168
emit sends the event on the main channel. The result of send is ignored with let _, because send returns an error when there are no receivers, and the comment says that is fine. The event is cloned for each send, since a channel takes ownership. Then it takes a read lock on the filtered map and, for each pair, sends only when the filter matches the event.

emit_simple and emit_namespaced build an Event and call emit, using Event::new and Event::namespaced from the types module. receiver_count and filtered_subscription_count report sizes. A manual Debug implementation uses debug_struct to print the two counts, because the senders inside need not be printed.

SharedAsyncEventBus is a type alias for Arc of the bus, and shared_async_bus creates one, so many owners can hold the same bus.

```mermaid
sequenceDiagram
participant C as caller
participant B as AsyncEventBus
participant M as main channel
participant F as filtered channel
C->>B: emit event
B->>M: send
B->>F: send if filter matches
```

## Tests and the stub
Lines: 169-262
The tests module is compiled only with both test and the async feature. The tests use the tokio::test attribute, which runs an async function on a test runtime, and receivers are read with recv and await. They check that a subscriber receives an emitted event, that a filtered subscription for UserManagement dot star receives only events in that namespace, that unsubscribe lowers the count, and that two receivers each get the same event.

When the async feature is off, a stub AsyncEventBus with a private unit field exists, with a Default implementation and a new function that panics with a message saying the feature is required. This keeps code that names the type compiling, and a mistaken use fails clearly at run time.

The rest of the crate uses this file through the events module, which is defined in mod.rs. Callers of the async bus are defined elsewhere.
