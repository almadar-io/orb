## What this file is for
Lines: 1-44
This file is the root of the events module in orbital-core's base crate. It holds the module documentation and the module declarations. The comment calls the module a pub/sub event system for cross-orbital communication, with synchronous callbacks through EventBus, async receivers through AsyncEventBus when the async feature is on, event names namespaced as TraitName dot EVENT_NAME, and wildcard patterns such as TraitName dot star or a single star. A doc example shows subscribing to an exact event, a namespace and all events, then emitting.

Three lines declare child modules with pub mod: async_bus, bus and types. Each is a separate file. Declaring a module as pub makes the child path usable from outside the crate, so both orbital_core::events::bus and the items re-exported below can be named.

```mermaid
flowchart LR
A[events mod] --> B[bus]
A --> C[async bus]
A --> D[types]
```

## Excluded events
Lines: 45-61
bus_excluded_events returns &'static [String], a borrowed slice that lives for the whole program. It reads the dispatch facts from the language registry, takes the bus_excluded list with map and as_slice, and calls expect, which panics with the given message if no facts are present. The message says a kernel dispatches only after its operator table or a registered program supplied the facts. The doc comment explains why: a bare UI:INIT on the bus would broadcast a re-INIT into every trait on the page.

is_bus_excluded_event checks whether a name is in that list, using iter and any with a comparison closure. The comment says a control wired to such an event is dead on both execution paths, so a checker can use this function to flag it. Where that check lives is defined elsewhere.

## Re-exports
Lines: 62-69
The last lines use pub use to re-export items at the module root: shared_bus, EventBus, EventCallback and SharedEventBus from bus, and Event, EventFilter and SubscriptionId from types. A re-export lets callers write events::EventBus without knowing the file layout.

Two cfg attributes pick the async exports. With the async feature, shared_async_bus, AsyncEventBus and SharedAsyncEventBus are exported. Without it, only AsyncEventBus is, which is the stub that panics when created. This keeps the module's public names stable across feature settings.

The rest of the crate uses this module as the one path to the bus types. Which other modules publish or subscribe is defined elsewhere.

```mermaid
flowchart LR
A[bus] --> D[events root]
B[types] --> D
C[async bus] --> D
D --> E[callers]
```
