## What this file is for
Lines: 1-18
This module wires cross-orbital event listeners for the runtime kernel. A trait in one orbital can declare that it listens to an event emitted by another, and this file holds the table of those declarations and the code that registers, queries and removes them. It sits in the kernel module of the runtime crate.

The imports show where things live: the event bus, SubscriptionId, ValueMap and Value come from orbital_core_base, and the Evaluator and BindingContextBuilder come from orbital_core_eval. The cfg attribute pulls in the std prelude when the std feature is off. RwLock comes from orbital_core_base::sync rather than std, so the same code builds on hosts with their own locking.

## ListenerInfo
Lines: 19-62
ListenerInfo is a public struct that derives Debug and Clone. It records one registered listener: the event pattern, the target trait name, the owning orbital, the internal event it triggers, an optional ListenSource scope, an optional payload mapping, an optional guard and an optional per key. Several of those are Option<Arc<...>>, so cloning a ListenerInfo copies a pointer and not the whole expression tree. Option marks a clause that may be absent, and Arc is a thread-safe reference count that shares one allocation.

matches_source is a method that delegates to matches_listen_source, which is defined in orbital_core_base and re-exported at the bottom of the file. Its doc comment says ids are compared first, so a rename cannot break a match, and then names.

TriggerCallback is a type alias for Arc<dyn Fn(&str, &str, Value) + Send + Sync>: a shared closure that can be called from any thread. The dyn keyword is a trait object, a value whose concrete type is hidden behind the Fn trait.

```mermaid
classDiagram
ListenerManager --> ListenerInfo : holds many
ListenerManager --> TriggerCallback : optional
ListenerInfo --> ListenSource : source
```

## The ListenerManager and register
Lines: 63-190
ListenerManager owns the event bus handle, a table from trait name to Vec<ListenerInfo>, an order list of trait names, and an optional trigger callback. The table and the order sit in RwLock<Arc<...>>. That is copy on write: a fork shares the Arc, and Arc::make_mut clones the data only when a registration needs to change it while someone else still holds it.

The Debug implementation is written by hand with debug_struct, because it wants to print a computed listener_count. new builds an empty manager, and with_trigger_callback takes self by value and returns it, a builder style.

register takes a ListenDefinition and returns Result<SubscriptionId, String>. It splits the event address when no explicit source is given, defaults the triggered event to the event pattern with unwrap_or_else, and wraps the mapping and guard in Arc. If there is no trigger callback it uses subscription id zero and subscribes nothing. Otherwise it subscribes a move closure to the bus. The closure builds an Evaluator and a binding context from the payload, evaluates the guard and returns early when it is false or errors, remaps the payload by evaluating each mapping expression, and calls the callback. The move keyword transfers ownership of the captured variables into the closure so it can outlive the function.

Finally it records the ListenerInfo, adds the trait to the order the first time it is seen, and pushes the info with entry and or_default.

## Queries and bookkeeping
Lines: 191-287
register_all maps register over a slice and collects a Vec of Results, so one bad listener does not hide the others. unregister_trait drops a trait from the order with retain, removes its infos, unsubscribes each from the bus and returns the count. get_listeners, all_listeners and listener_count are reads under the read lock.

share_from replaces this manager's table and order with clones of the other's Arcs, which is how a fork avoids rebuilding the table. matching is the synchronous fan-out query used by cascade dispatch: it walks the order list, looks up each trait's listeners, flattens them and filters by event pattern and source with an iterator chain, cloning the matches. is_keyed checks for a per clause with is_some_and. order and follow_order let a fork copy its parent's fan-out order, putting traits the parent does not name after the rest.

```mermaid
flowchart LR
A[register] --> B[order list]
A --> C[listener table]
D[matching] --> B
D --> C
E[share_from] --> C
```

## Tests and how the crate uses this file
Lines: 288-646
The tests build ListenDefinition values by hand and check registration, fan-out in registration order across twenty repeats, a re-registered trait moving to the end, the callback firing through the bus, a guard blocking one payload and passing another, payload mapping, and that guard and mapping are one shared Arc checked with Arc::ptr_eq and strong_count.

The last lines re-export matches_listen_source from orbital_core_base with allow(unused_imports). The kernel's registration and dispatch code, defined in other files, calls register, matching and follow_order; the lazy module also registers listeners through this manager.
