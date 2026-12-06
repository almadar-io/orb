## What this file is for
Lines: 1-8

This file holds the one arrival-order queue behind the kernel's lane (EXEC-CONC-2 and EXEC-CONC-8). Work that cannot run yet waits here under a ticket, and the kernel, not the host, picks what runs next. The server's start and resume queue and the client's fold queue are its two callers; each decides when an entry may run, and this queue decides the order.

It is a small private helper inside embed, visible only to the crate through pub(crate). It imports VecDeque and, when the std feature is off, the std prelude.

## The generic queue
Lines: 9-45

TicketQueue is a struct generic over a work type W, holding a VecDeque of pairs of a ticket number and the work. Generics let one queue type serve both callers without knowing what the work is. Default is implemented by hand, not derived, because a derive would add the bound that W itself is Default, which is not needed to build an empty queue.

The methods are small. is_empty, push to the back and pop_front are direct. take_first takes a closure of type impl Fn from a reference to W to bool, finds the position of the first entry the closure accepts with position and the question mark operator, and removes it with VecDeque remove, which returns an Option. any and retain take similar closures, the first reporting whether some entry matches and the second keeping only entries the closure accepts. Each closure bound is a trait bound written in argument position.

```mermaid
flowchart LR
A[push] --> B[entries]
B --> C[pop_front]
B --> D[take_first]
B --> E[any]
B --> F[retain]
```

## How the crate uses it
Lines: 45-45

The fold order file in this folder uses it as TicketQueue of QueuedFold, with take_first to find the oldest queued answer for a given flight, and the server file uses it for its start and resume queue. Those callers are defined elsewhere.
