## What this file is for
Lines: 1-30
This file decides who owns each trait's state, and which listens edges cross owners (P-057 Phase 4). The doc comment borrows the Erlang idea of a process: an owner is a viewer's session, the program's one shared instance, or a keyed row. A delivery along an edge that crosses owners is a message from one owner to another, and one that stays inside an owner is that owner's own work. Both kernels read this fact from program/inputs with owners true and never derive it again.

OwnerClass is a Copy enum with three variants, Session, Shared and Row, each documented, and an as_str method that matches on self and returns a static string. Copy on a small enum lets values be passed freely without moving.

## The owners fact
Lines: 31-119
owner_class on RuntimeKernel returns Row if some listener of the trait has a per key, Shared if the trait is program wide or belongs to a store driver's orbital, and Session otherwise. The if chain reads in priority order.

owners_fact builds a Value with a sorted list of traits with their owners, and a list of edges. For every listener it takes the source trait out of a ListenSource, matching two variants in one arm with the or pattern, and decides whether the edge crosses: it does when keyed, when the owner classes differ, or when no source is named and the target is not a session trait. Edges are collected as tuples and sorted, and a tuple of strings and bools sorts lexicographically, which makes the output deterministic. outcome_owners reports each outcome's class and whether it crosses relative to the first step of the dispatch, with a closure that builds an owner id.

```mermaid
flowchart LR
A[owner_class] --> B[Session]
A --> C[Shared]
A --> D[Row]
E[owners_fact] --> A
```

## Messages and the runner
Lines: 120-189
OwnerMessage is a crate-visible enum: Deliver carries a VecDeque of CascadeItem, and Tick carries a trait, a tick and rows. UnitOwner says where a delivery steps: Send to a pool and an optional scheduler index, or Here with an optional LaneGuard held for the unit. OwnerRunner is a trait with Send + Sync bounds and one method, run_owned, which the host implements.

A thread_local Cell flag, DETACHED, marks detached work, and DetachedScope sets it on enter and restores the old value on Drop, the same scope guard idea used elsewhere in the kernel. Mailbox holds a mutex over a pair of a message queue and a draining flag. OwnerPool keeps scheduler kernels, row lanes, mailboxes, the program mailbox and Weak pointers to the program kernel and the runner. A Weak reference does not keep its target alive, which avoids a reference cycle. scheduler_count picks one per core, clamped between 2 and 9, minus one.

## Routing and draining
Lines: 185-289
OwnerPool methods choose a scheduler by hashing: session_scheduler and scheduler_of use DefaultHasher, so a row always lands on the same scheduler, keeping its deliveries first in first out. mailbox and kernel look up by an Option<usize>, where None means the program's own kernel; Weak::upgrade returns an Option because the kernel may be gone. owner_turn enters the right lane and errors if the owner ended.

send pushes a message and starts a worker only if the mailbox was not already draining, using mem::replace on the flag. On std non-wasm targets it submits drain to a shared worker pool, and on error logs and clears the flag; the cfg attributes pick the code per build. busy checks every mailbox and lane. drain loops popping messages until empty, enters a DetachedScope, starts the crossing or tick, and hands the progress to the runner.

```mermaid
sequenceDiagram
participant K as Kernel
participant P as OwnerPool
participant W as Worker
K->>P: send
P->>W: submit drain
W->>P: pop message
W->>K: run_owned
```

## Kernel methods and tests
Lines: 290-526
serve_owners stores the runner and a Weak self reference. turn_stats and step_costs report costs per owner, and owner_work_in_flight tells a host that work remains. owner_pool builds the pool lazily the first time, using OnceCell-like get and set on self.owners and assembling one scheduler kernel per index. viewer_waits reads the detached flag. scheduled_rows, owner_of and unit_owner decide where a delivery steps, and the doc comment states the lock order: viewer scheduler lane, program lane, then one row turn, so no two dispatches wait on each other. session_owner, viewer_owner, owned_by, owner_of_site and send_tick_rows finish the routing.

The test module, compiled only with std and not on wasm, serves a small program and checks that a detached delivery to a store ask's own frame steps here, while one to the driver's program frame is sent. Dispatch and tick code in other kernel files call these methods.
