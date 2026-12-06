## What this file is for
Lines: 1-29
This file computes the program's wire table: which trait hears which emit. The header says the answer comes from the one source-identity rule the kernel delivers by, in the listen_match module, so a wire that is drawn is a delivery the running program makes. It sits in the contract module of orbital-core's base crate.

The imports bring in BusEventSource, the matches_listen_source function, schema types such as OrbitalSchema, TraitDefinition and TraitReference, serde's Serialize, a HashMap and an Arc. EventWire is a struct deriving Serialize with camelCase names. It holds the emitter orbital and trait, the listener orbital and trait, the event, and an optional triggers value naming the listener event the delivery steps.

Instance is a private struct with a lifetime parameter. It holds borrowed orbital names and an Arc of the trait definition. Arc is a shared pointer with atomic counting, so cloning it is cheap and does not copy the definition.

```mermaid
classDiagram
EventWire --> OrbitalSchema : built from
Instance --> TraitDefinition : def
```

## Collecting trait instances
Lines: 30-61
event_wires takes a borrowed schema and returns a Vec of EventWire in schema order. Its first loop turns every trait reference of every orbital into an Instance. A match on TraitReference handles the two forms. An Inline reference holds the definition directly, and the Arc is cloned. A Reference form names another trait, and the code resolves it by looking through every orbital's traits for an inline trait with that name, as the comment says the kernel registers it. This uses as_ref, or, and_then, flat_map and find_map, a chain of Option and iterator steps that stops at the first match. A guard on the match arm, if &def.name == wanted, picks the right trait. A reference that names nothing declares nothing and is skipped by the if let.

## Indexing listeners by event
Lines: 62-79
A local type alias, Listen, names a tuple of the instance index, an optional ListenSource and an optional triggers string. Type aliases declared inside a function stay private to it.

The second loop builds a HashMap from event name to a list of Listen entries. For each instance and each of its listens, flat_map over the optional list handles a trait that has no listens. If the listen has an explicit source, the event and source are used as written, otherwise split_event_address splits an address such as an orbital, trait and event into an event and a source. The entry call with or_default creates the list on first use. Storing the instance index rather than a reference keeps the map simple.

## Matching emits to listeners
Lines: 80-112
The last loop goes through every emitter. For each it builds a BusEventSource with the orbital, orbital id, trait and trait id, and Default::default for the rest through struct update syntax. The field r#trait uses the r# prefix because trait is a keyword.

For every event an emitter declares, it looks up listeners in the map. by_event.get returns an Option, and into_iter with flatten turns a missing entry into an empty loop. A listener index equal to the emitter's index is skipped, so a trait never hears itself. matches_listen_source applies the kernel's rule, taking the declared source, the listener's orbital and the emitter's source. A passing pair pushes an EventWire.

```mermaid
sequenceDiagram
participant E as emitter
participant M as event map
participant K as matches listen source
E->>M: emit event
M-->>E: listeners
E->>K: declared source and emitter
K-->>E: match or not
```

## Tests and how the crate uses it
Lines: 113-192
The tests build a schema from JSON with two orbitals. Cart has traits Basket, which emits ADDED, and Badge, whose listens are given by each test. Shop has Banner, which listens to ADDED from any source. A pairs helper turns wires into tuples of emitter, listener and event for comparison.

One test checks that a listen with a matching source gives a wire and an any source hears every emitter. A control test checks that a listen naming another source gives no wire. Another checks that a listen with no source field reads its address form. The last edge case checks that a trait never hears itself.

The rest of the crate uses event_wires wherever the wire table is drawn or checked. Those callers are defined elsewhere, but the header says the point is that the drawing agrees with real kernel delivery.
