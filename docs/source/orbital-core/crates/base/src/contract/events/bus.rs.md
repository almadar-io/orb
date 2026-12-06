## What this file is for
Lines: 1-62
This file is the synchronous event bus, a thread-safe publish and subscribe system. The header lists what it supports: synchronous callbacks, async receivers through Tokio channels, event namespacing with wildcard patterns, and subscription management. In this file only the callback part is present, and the async part is in the sibling async_bus file.

The imports are Event, EventFilter and SubscriptionId from the types file, the crate's own RwLock, an atomic counter and Arc. EventCallback is a type alias for Box of dyn Fn taking a reference to an Event, with Send and Sync bounds. A boxed trait object lets subscriptions hold closures of different types in one list, and Send and Sync make them safe to use across threads.

Subscription is a private struct with an id, a filter and a callback. EventBus has an atomic id counter, an RwLock around a Vec of subscriptions, an RwLock around a Vec of events for history, a flag for whether to keep history and a maximum history size. The doc example in the comment shows on, emit and off.

```mermaid
classDiagram
EventBus --> Subscription : subscriptions
Subscription --> EventFilter : filter
Subscription --> EventCallback : callback
```

## Subscribing
Lines: 63-150
new creates a bus with history off and a maximum of 100. with_history turns history on with a given size. generate_id uses fetch_add on the atomic counter.

on takes a pattern text and a callback of a generic type F with a where clause: F must implement Fn over a reference to an Event, be Send and Sync, and have the lifetime 'static, which means it owns what it uses and holds no short-lived borrows. This is needed because the closure is boxed and stored beyond the call. The pattern becomes an EventFilter with from, and the subscription is pushed under a write lock. on_filter takes a filter directly and on_any is on with the pattern star.

off removes a subscription. It takes the write lock, records the length, calls retain to keep only entries with a different id, and returns whether the length shrank.

## Emitting and inspecting
Lines: 151-234
emit first stores the event in history when history is on, removing the oldest when the size is over the maximum, using remove at index zero. It then takes a read lock on the subscriptions and calls each callback whose filter matches. Calling a stored closure uses the form (sub.callback)(&event), where parentheses are needed to call a field. The read lock is held while callbacks run, so a callback that tries to subscribe on the same bus would wait for a write lock, and that is a hazard to know when reading this code.

emit_simple and emit_namespaced build events. subscription_count, subscriptions_for, clear, history and clear_history round out the API. subscriptions_for builds a test event from the pattern and lists the ids whose filters match, an iterator chain of filter, map and collect. history returns a clone of the list, so the caller gets its own copy.

A manual Debug implementation prints the subscription count and the history flag. SharedEventBus is a type alias for an Arc of the bus and shared_bus makes one.

```mermaid
sequenceDiagram
participant C as caller
participant B as EventBus
participant S as subscription
C->>B: emit event
B->>B: store in history
B->>S: filter matches
S-->>C: callback runs
```

## Tests and how the crate uses it
Lines: 235-451
The tests use an Arc of AtomicUsize as a counter that the closure increments, with a clone moved into the closure by the move keyword. They check a simple subscribe and emit, unsubscribing, the star wildcard, the namespace wildcard, two subscribers on one event, payload delivery through a shared lock, history, the maximum history size, subscription counts, clearing, a shared bus emitted from a clone, and the emit helpers.

The rest of the crate uses this bus through the events module, whose mod.rs is a separate file. Which parts of the crate subscribe or emit are defined elsewhere.
