## What this file is for
Lines: 1-37
This file defines useBusIngress, described as the one bus subscription: it forwards bus events into the kernel and paints what the kernel answers. The header states the routing rule. Which trait hears an event is the kernel's answer, never this hook's. A component emit lands on a qualified key of the form UI:Orbital.Trait.EVENT, which names the emitting trait, and becomes one settled dispatch of that trait; the kernel then fans the cascade out to the declared listen routes. A bare UI:EVENT key is an emit from outside any trait scope and is handed to the kernel as an emitted event. A republished kernel echo that was already delivered is dropped, to avoid ping pong.

The imports include claimDispatch from a bus-claim library, useEffect, core types, a logger, the bus context type and the pending helpers beginPending and endPending from the core folder. BusDispatch is a function type returning a promise, taking a trait name, event key, payload and optional tick. BusEmitDelivery takes an EmittedEvent and returns a promise.

```mermaid
flowchart LR
A[Event bus] --> B[useBusIngress]
B --> C[settle]
B --> D[deliver]
```

## Setup and helpers
Lines: 38-84
The hook takes the surfaces map, trait index, the settle and deliver callbacks, the event bus and the set of every trait name in the app, and returns void. Everything lives in one useEffect. Inside it keeps arrays and sets for unsubscribes and for the qualified and bare keys already subscribed, plus a WeakMap from event source to a painter trait name.

deliveredHere decides whether a source is a republished echo from a trait of this app, on this page or off it. raisedByGuest checks the WeakMap. withPending marks the firing control's busy key before running a promise returning function and clears it in finally, logging errors in catch; the void keyword discards the promise. dispatch first asks claimDispatch whether the event was already claimed, and returns if so, then settles.

## Subscribing
Lines: 86-124
subscribeQualified builds the qualified key, skips duplicates using a Set, and registers a listener with eventBus.on that ignores echoes and guest raised events and otherwise calls dispatch. subscribeBare does the same for the bare key, but builds an EmittedEvent with conditional spreads, an idiom that adds a property only when it exists, and calls deliver. A loop over the surfaces subscribes every event of each trait, and for each listen route it subscribes the source's qualified key when there is one and the bare listened event.

## Guest views and cleanup
Lines: 126-156
For traits that paint guest views, the hook maps their scope prefix to the trait name. When any exist and the bus has onAny, a wildcard listener handles events from a guest: if a key starts with a guest scope and a painter is known for the source, it dispatches to the host trait with a composed event name; otherwise it learns a painter by parsing the key for an unknown trait. The effect returns a cleanup that calls every unsubscribe. The dependency array lists all the inputs.

```mermaid
sequenceDiagram
participant U as UI
participant B as Bus
participant I as useBusIngress
participant K as Kernel
U->>B: UI qualified key
B->>I: event
I->>K: settle dispatch
K-->>I: answer painted
```

The circuit kernel hook, defined elsewhere in this folder, calls this hook with its settle and deliver functions.
