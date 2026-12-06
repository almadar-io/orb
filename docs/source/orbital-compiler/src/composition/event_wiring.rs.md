## What this file is for
Lines: 1-33
This module applies cross-orbital event wiring to typed orbital definitions. A wiring entry says that one trait emits an event and another trait listens to it, so two orbitals can talk across their boundary. It is a port of the TypeScript event-wiring builder.

EventWiringEntry is a plain struct with four String fields: from, event, to and triggers. It derives Debug, Clone, Serialize and Deserialize. A derive generates trait implementations at compile time, here printing, copying and serde conversion to and from JSON.

```mermaid
classDiagram
class EventWiringEntry
class Serialize
class Deserialize
Serialize <|-- EventWiringEntry
Deserialize <|-- EventWiringEntry
```

## Helpers
Lines: 34-70
find_inline_trait_mut walks every orbital and every trait reference, and returns a mutable borrow of the first inline trait with the matching name. TraitReference is an enum, and the code uses if let to match only the Inline variant, skipping reference traits. The traits are held in an Arc, so Arc make_mut gives mutable access, cloning the data first if the Arc is shared. This is copy on write. The lifetime a on the function ties the returned borrow to the input slice.

has_emit and has_listen are predicates over slices using iter and any. They keep the wiring idempotent: a listen counts as present only when both the event and the triggers value match, and as_deref compares the optional triggers string.

## apply_event_wiring
Lines: 71-145
apply_event_wiring takes a mutable slice of Orbital and a slice of entries, and returns Result of unit with ComposeError, defined in compose_behaviors. It mutates in place, where the TS version cloned and returned a new array, and the error type is there for symmetry because nothing here can fail.

For each entry it finds the source trait. It creates the emits list if it is None, and pushes an EmitDefinition with scope External when the event is not there yet. Then it finds the target trait and does the same with a ListenDefinition carrying the triggers event. Every other field is set to None, and a comment says the emit is an obligation, not an offer, because it came from an explicit entry. The expect calls state the invariant that the list was just initialized.

```mermaid
sequenceDiagram
participant W as apply_event_wiring
participant S as source trait
participant T as target trait
W->>S: find and add emit
W->>T: find and add listen
```

The typed function is exported from the composition module. compose_behaviors has its own Value-based twin that does the same on raw JSON, and it imports EventWiringEntry from here.
