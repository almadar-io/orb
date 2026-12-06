## What this file is for
Lines: 1-13
This file supports rule EXEC-STORE-4 across deferred asks. A store driver does its keyed I/O in later dispatches, so a store ask parks without holding the lane until a dispatch of the driver's work replies, or until that work settles with no reply. The file gives the kernel the waiting machinery for that.

Its only unconditional item is carries_reply, a crate-visible function that scans the outcomes of a dispatch, flat-mapping effect results, and asks whether any is an Emit of one of the REPLY_EVENTS whose payload carries the reply key of the ask. The matches! macro with a guard does the test. The rest sits in a module named native, chosen at compile time.

## Two versions of one module
Lines: 15-16
The file defines the module native twice, once under cfg(all(feature = "std", not(target_arch = "wasm32"))) and once under the negation of that condition. Conditional compilation keeps exactly one of them, so callers see one API but get different behavior on the native build and on builds without threads. The last lines re-export the same three names, offer_reply, LegWait and SharedReads, from whichever module is compiled.

```mermaid
flowchart LR
A[store_park] --> B[native threaded]
A --> C[native fallback]
B --> D[LegWait]
C --> D
```

## The threaded LegWait
Lines: 17-100
Role is an enum with three variants: Own, a leader that other reads can follow, and a follower that holds an Arc of an AtomicBool recording whether it has parked. LegWait pairs a mount lineage with a role. A MountLineage, defined in the mount_barrier module, is the thread-shared record of open tickets and replies for one store ask.

enter returns a LineageScope guard so deferred asks on this thread count as the leg's work until the scope drops. has_open_work, ready and wait each match on the role: a follower waits for the offered reply, other legs wait for a reply or for their open tickets to reach zero. park_follower uses an atomic swap with SeqCst ordering, which sets the flag and returns the old value in one step, so only the first call returns true. landed offers the reply to followers and closes the lead.

## Offering a reply and shared reads
Lines: 102-224
offer_reply is called with the outcomes of a finished dispatch. It collects the reply keys, finds the lineage of the current thread, and, when the lineage's store ask is the one the outcomes reply to, offers the outcomes to it. Debug logs cover a reply outside any lineage or in another one. let-else exits early when there is no lineage.

SharedReads is a clonable handle to a mutex-guarded vector of reads in flight, implemented with a manual Debug that prints only the count. This is rule EXEC-STORE-7: an identical read may share one driver call. ReadLead is the leader. It implements Drop, which closes the lead and, if no reply came, offers an empty set of outcomes so followers do not wait forever. close uses retain with Arc::ptr_eq to remove its read.

wait_for decides the role. A write to an entity stops reads of that entity from taking followers. An ensure ask or a non-read request gets its own leg. An identical read in flight with the same driver and request yields a follower. Otherwise the ask leads and is pushed into the in-flight list.

## The fallback module
Lines: 226-281
On builds with no completion sink, LegWait is a unit struct. Every method returns a neutral value: no open work, always ready, no reply, no shared key, never parks. SharedReads is also a unit struct whose wait_for returns a plain LegWait. A driver's asks are answered in its own dispatch and nothing parks. Keeping the same method names means the rest of the kernel compiles with no cfg lines of its own.

## Tests
Lines: 283-411
The tests are compiled only for native std builds. They build asks with a driver named Rows and read and write requests. They show an identical read in flight is followed and answered by the leader's reply, that a different entity or id leads its own, that a landed read takes no followers, that a write to the same entity stops sharing while a write to another entity keeps it, that a dropped leader ends its followers with an empty reply, and that writes never share. The kernel's store driver code uses LegWait and SharedReads when it parks asks.
