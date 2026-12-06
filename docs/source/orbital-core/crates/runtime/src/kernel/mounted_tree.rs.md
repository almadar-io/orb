## What this file is for
Lines: 1-30
This file answers program/self with mounted true (EXEC-DIST-15): the mounted orbital as a tree. The kernel answers it from the page its session's last route mount opened. The doc comment gives the order: boot endpoint traits first, then the page's own traits that no mounted trait embeds, each followed by the traits it embeds, depth first. Then linked traits from other orbitals reached by event wires, an observer flag, and a list of wires that lists every delivery between two listed traits.

It imports helpers from callsite_capture, the TraitOwners type from the crate, EventWire and schema types from orbital_core_base. PROGRAM_SESSION is the empty session key. names turns an iterator of strings into a Value array, and opt_string maps an Option to Value::Null or a string with map_or.

## Reading the machine
Lines: 28-89
emitted_events walks a serde_json::Value recursively. A match on the JSON enum handles arrays and objects; for an array that begins with the word emit, it records the event name once, then recurses into each item. That is a tree walk with a mutable accumulator passed by reference.

machine_entry takes a TraitDefinition and returns a pair of Values: the states, each with name, isInitial and isTerminal, and the transitions, each with index, from, to, event, whether it is guarded, and the events it emits. The from field is an enum StringOrArray, matched into a Vec either way. Iterator chains with enumerate and map build the lists.

```mermaid
flowchart LR
A[TraitDefinition] --> B[machine_entry]
B --> C[states]
B --> D[transitions]
D --> E[emitted_events]
```

## Session pages and linked traits
Lines: 90-221
The impl block on RuntimeKernel keeps a page per session. page_session_key uses the thread's session or the program session, as an Arc<str>. record_session_page stores the page in a lock-protected map, record_route_page resolves a route through page_circuit and records it, and session_page reads it back. boot_traits collects the traits of boot-side protocol pages from each_inline_page. session_instances lists each running instance of a trait as entityId and state, using filter_map with a question mark inside a closure that returns Option.

linked_traits finds traits of other orbitals that the mounted traits talk to. A first pass takes one wire away from a mounted trait into an orbital that owns no mounted trait. A second pass, a while loop over a growing vector, adds every wire inside that orbital. It uses an index and clones the name each time, which avoids borrowing the vector while it is extended.

## Building the tree
Lines: 222-401
mounted_tree returns Result<Value, String>. It needs a session page, so it errors with a message when none was opened. It collects boot, boot-embedded and page traits without duplicates, builds the owners table and the wire list with flat_map over the registered schemas, and computes the linked traits. Closures children and sources borrow locals; children filters embedded trait references to the mounted ones.

It marks observers with a loop to a fixed point: the asking trait is an observer, and so is any trait that listens to an observer, until no new trait is reached. Then it walks with an explicit stack of tuples of name, parent and depth, instead of recursion, pushing roots in reverse so the pop order is declaration order. For each trait it builds a map with trait, orbital, parent, depth, embeddedIn, renders, linked, observer, stepsIn, linkedEntity, instances, states, transitions, emits and listens. A trait embedded in several places is placed once, at the first.

Last it builds the wires list, keeping each distinct delivery whose two ends were both placed, and returns an object with page, traits and wires. Other kernel code calls mounted_tree when a step evaluates program/self; the caller is defined elsewhere.

```mermaid
sequenceDiagram
participant S as Step
participant K as Kernel
participant T as TraitOwners
S->>K: program self mounted
K->>T: owners and wires
K->>S: page traits wires
```
