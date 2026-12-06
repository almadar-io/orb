## What this file is for
Lines: 1-67
This file implements held values, the rule EXEC-DIST-16. A browser kernel keeps big lists and records that it has already handed to a host, and instead of sending the same data again, it names it by reference. Inside a render-ui payload or a state frame, such a value is written once as an object with a dollar-held id and a value, and later as an object with only the id. The host keeps the id until it is released.

HELD_MARKER is the string key. HeldWeak is a private enum of two variants, each holding a std Weak pointer to a reference-counted vector or map. A Weak pointer does not keep the data alive, and strong_count tells whether anyone else still holds it, which is how alive works.

HeldValues is the public record of what one host has been given. It holds a BTreeMap from a memory address, as a usize, to an id and a HeldWeak, plus the next id and a list of released ids. It derives Default, and new calls it. take_released swaps the vector with an empty one through core::mem::take, giving ownership of the ids to the caller. held returns the count. sweep, which is private, collects the addresses whose values are dead and moves their ids to the released list, so the host can drop them.

```mermaid
flowchart LR
A[HeldValues] --> B[sent map]
A --> C[released ids]
B --> D[HeldWeak]
D --> E[Weak pointer]
```

## The thread-local scope
Lines: 69-138
Scope is a private struct that bundles a HeldValues with pending entries, a writing flag and a render depth. Its id_of method looks up an address in the sent map, keeps it only when still alive, and otherwise, while writing, searches the pending list. The chain uses Option combinators: get, filter, map, then or_else with a closure.

The crate macro kernel_local declares a static named SCOPE that holds a RefCell of Option of Scope. A RefCell checks borrowing rules at run time instead of compile time, and the macro name suggests a per-kernel thread-local; its definition is elsewhere. This global scope is how the serializer, which only sees a Value and a Serializer, can find the held state without it being passed through serde.

to_js_readable_json_held is the public entry. It is generic over a Serialize type, with a question-mark-Sized bound that also allows unsized types. It sweeps, remembers the next id, moves the caller's HeldValues into a new Scope with mem::take, and runs js_readable to validate the value first. Only if that passes does it set writing true and call serde_json::to_string. This is two passes: a check pass that records nothing, then a write pass. It then takes the scope back. On success it commits the pending entries into the sent map, and on failure it resets the next id, so a failed answer records nothing. The result moves back into the caller's HeldValues. The error type is String throughout.

```mermaid
sequenceDiagram
participant C as Caller
participant F as to_js_readable_json_held
participant S as SCOPE
C->>F: value and held
F->>S: open scope
F->>F: check pass
F->>S: writing true
F->>C: JSON text
```

## Writing a reference
Lines: 140-223
in_held_region takes a closure through impl FnOnce and runs it with the render depth raised by one when a scope is open. Held references are only written inside a render payload, and the depth tells write that it is in one. The function lowers the depth afterward. It takes a generic return type R, so any closure result passes through.

Held is a crate-visible enum generic over a Serializer: Done carries a finished result of the serializer's associated Ok and Error types, and Inline hands the serializer back so the caller can write the value normally. Decision is a private enum with Inline, Skip, Reference and First.

write is the core. Only an Array or Object that is shared, through Shared::is_shared, can be held, and its pointer address is the key. Inside SCOPE it chooses a decision. With no scope or no render depth it is Inline. A known value during the check pass is Skip, and during the write pass it is a Reference to the id. An unknown value in the write pass is downgraded to a Weak pointer, given the next id, queued as pending and written as First. The match on a tuple of an Option and a bool shows how Rust matches on several facts at once.

The writing step uses closures called immediately, so the question mark operator can be used on serializer calls. Reference writes a map of one entry, First writes two, the id and the value.

## Tests and use
Lines: 225-400
The tests build a program Value of shared records and a ClientEffect that renders it. A helper resolve walks decoded JSON and replaces references with the cached value, to show that reading the references gives back the plain text. The tests check that a shared value is sent once and then by reference, that a value nothing else holds is inline, that the plain encoder never writes references, that a shared value in a navigate is inline, and that the same value twice in one answer is sent once. They also check that a freed value is released and its id never reused, and that an answer that fails to write, here an integer too big for JavaScript, records nothing.

Other crate files, defined elsewhere, call to_js_readable_json_held for answers to browser hosts and call write from the serialization of Value. This file only shows the pieces it holds.
