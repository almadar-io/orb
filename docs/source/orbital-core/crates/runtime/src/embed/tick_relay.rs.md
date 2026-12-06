## What this file is for
Lines: 1-12

This file implements the coalesced relay of tick-stamped dispatches to other clients. Between flushes, only the newest item for each origin client, orbital and event is kept, so peers receive positions at snapshot rate and not one message per emission. The kernel decides what is kept and when a flush is due, and the host owns only the timer.

It is a submodule of embed. It imports EventRequest from the response module, LiveBroadcastItem and LiveTarget from the effects module, and BusEventSource. The public constant DEFAULT_TICK_RELAY_INTERVAL_MS is 50 milliseconds, about twenty updates a second. The private type alias Key is a tuple of an optional client id and two strings, a way to name a compound type once.

## The TickRelay struct
Lines: 14-70

TickRelay holds an interval and a vector of pending pairs of key and item. A Vec of pairs is used instead of a map so that flush can return items in the order each key first arrived. A manual Default impl sets the interval to the constant.

set_interval changes the window length. queue takes the orbital name and an EventRequest and returns Option of u64. The question mark on the request's tick returns None at once when the request carries no tick. Otherwise it builds a LiveBroadcastItem with source fields from the request, a Peers target and no dispatch, using struct update syntax with Default for the rest of the source.

The key is built, and the code notes whether the pending list was empty, which means this item opens a window. It then searches with iter_mut and find: if a slot for the key exists, the new item replaces the old with an assignment through the mutable reference, otherwise the item is pushed. The return value is opened.then_some of the interval, so the host learns to schedule a flush only for the first item of a window.

flush takes the pending vector with std::mem::take, which swaps in an empty vector and hands back the old one, then maps to items. That leaves the relay empty and the window closed.

```mermaid
sequenceDiagram
Host->>TickRelay: queue request
TickRelay-->>Host: Some interval or None
Host->>TickRelay: flush after timer
TickRelay-->>Host: newest items
```

## Tests and use
Lines: 72-130

The tests use a helper that builds an EventRequest with a tick, client and source trait, with Default for the other fields. One test, tagged EXEC-TICK-7, shows that the first item returns Some of 50, later ones return None, the newest value per key wins, and the flushed items keep first arrival order with the right origin, tick, orbital and Peers target. A control test shows a request without a tick is not relayed and a flushed window reopens with a changed interval. A third shows different events and orbitals are different keys.

The embedded kernel in the parent module, defined elsewhere, owns a TickRelay and calls queue and flush; this file keeps the policy of what to coalesce while the host supplies only the timer.
