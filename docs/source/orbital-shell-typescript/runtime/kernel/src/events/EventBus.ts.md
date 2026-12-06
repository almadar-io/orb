## What this file is for
Lines: 1-47
This file is a platform-agnostic publish and subscribe event bus for communication between traits. The header says it runs in the browser and in Node. It is in the events folder of the TypeScript shell's kernel package.

It imports createLogger from the logger package and several types from the runtime types file. It makes a logger named almadar:runtime:eventbus; diagnostic output is gated by that namespace. The EventBus class implements the IEventBus interface, meaning the compiler checks that the class has every member the interface declares.

The class has a private map from event type to a Set of listeners, a maxDepth and a depth counter. The constructor takes an options object with defaults. The debug option is accepted for backwards compatibility and discarded with void. maxDepth defaults to 10 through the nullish coalescing operator.

## Emitting
Lines: 49-137
emit takes the event type, an optional payload, an optional source and an optional routing key. First it checks the circuit breaker: if depth has reached maxDepth, it logs an error and returns, which stops circular emit and listen chains. Then it builds a RuntimeEvent with the type, payload, a Date.now timestamp and the source.

The delivery key is the routing key when given, else the type. The comment explains dual carry: an id-keyed emit must also reach bare-name subscribers, so a secondary set is looked up under the type when the routing key differs. The listener count is only used for logging, and an emit with no listeners is a debug log, not a warning.

The depth counter is raised, then a try and finally block guarantees it is lowered even if a listener throws. A local Set named delivered makes sure a listener subscribed under both keys receives the event once. The inner deliverTo closure copies the set with Array.from, which avoids trouble if a listener subscribes or unsubscribes during iteration, and catches and logs each listener's error so one listener cannot stop the rest. Wildcard listeners under the star key then receive every event except when the type itself is star.

```mermaid
sequenceDiagram
Emitter->>EventBus: emit
EventBus->>EventBus: check depth
EventBus->>Listener: primary key
EventBus->>Listener: type key
EventBus->>Listener: wildcard
```

## Subscribing and inspecting
Lines: 139-197
on adds a listener to the set for a type, creating the set when missing, and returns an Unsubscribe closure that removes the listener and deletes the set when it is empty. onAny subscribes under the star key. hasListeners, getRegisteredEvents, clear and getListenerCount read or reset the map; the last is for testing.

## The factory
Lines: 199-205
createEventBus takes optional options and returns a new EventBus typed as IEventBus, which hides the class behind its interface.

## How the crate uses it
Lines: 205-205
The package index re-exports this file. The runtime types file, defined elsewhere, declares IEventBus, RuntimeEvent, EventListener and Unsubscribe. The emit-stamp file in this folder fills the source an emit carries.

```mermaid
classDiagram
IEventBus <|-- EventBus
EventBus --> RuntimeEvent : emits
EventBus --> EventListener : holds
```
