## What this file is for
Lines: 1-14

This file holds the client role's dispatch order (EXEC-CONC-8). A dispatch that owes the host a leg opens a flight in the order the kernel ran it, and answers fold in flight order whatever order the posts resolve in. An answer that arrives ahead of an older open flight is queued and handed back later by next_fold on the embedded kernel; the host orders nothing.

It is a private submodule of embed. It imports AppliedWire from the wire module, FoldBase from the parent, EventResponse, EmittedEvent, a Mutex and the TicketQueue defined in the sibling file, plus BTreeSet and HashSet from the standard library.

## Types the order moves
Lines: 16-66

EmitOrigin is a Copy enum with Peer and Own, telling who has already run an emit that is delivered only to its listeners. Work is an enum with two variants: Answer holds a response, a set of already delivered pairs and an optional FoldBase, and Emit holds an emitted event with its origin. An enum variant can carry named fields like a struct, and the compiler checks every match covers both.

QueuedFold pairs a flight number with its work. FoldProgress is a public enum: either Applied, holding a Box of AppliedWire, or Queued with a ticket. FoldedNext carries a ticket and an outcome that is a Result of AppliedWire or a String error. Order is the private state with the next flight number, the next ticket, a BTreeSet of open flights, which keeps them sorted so the first element is the oldest, and a TicketQueue of QueuedFold. FoldOrder wraps Order in a Mutex, and Ready wraps the work that may be folded now. Default is derived so these start empty.

## Opening, admitting and taking work
Lines: 72-110

open locks the state, assigns the next flight number, adds it to the open set and returns it. admit takes a flight and some work. It returns a nested Result: an outer error String if the flight is not open, and an inner choice of Ready now or a ticket to wait under. Nested Result is used to separate a bad call from a normal delay. The work folds at once only when the flight is the oldest open one and nothing of its own is already queued; otherwise it is pushed on the queue under a new ticket.

take_next finds the oldest open flight, using the question mark operator on Option to return None if no flight is open, and takes the first queued entry for that flight. It returns the ticket and a Ready.

```mermaid
stateDiagram-v2
[*] --> Open : open
Open --> Ready : admit when oldest
Open --> Queued : admit behind older flight
Queued --> Ready : take_next
Ready --> [*] : end
```

## Ending flights and how the crate uses it
Lines: 112-125

end removes the answers still queued for a flight, using retain on the queue, and removes the flight from the open set, returning whether it was open. end_all drops every queued answer and clears the open set, for a host that posts and folds synchronously and so has no overlapping dispatches.

The embedded kernel in the parent module owns a FoldOrder and calls open when a dispatch starts, admit when an answer arrives, take_next from next_fold and end when the flight finishes. Those callers are defined elsewhere.
