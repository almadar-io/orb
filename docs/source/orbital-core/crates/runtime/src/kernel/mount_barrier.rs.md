## What this file is for
Lines: 1-17
This file holds the mount lineage, part of rule EXEC-SEED-7 across deferred asks. When a route mount delivers its $MOUNT events, the work they start forms a lineage, and the page's own seeds must wait until that work has settled. A keyed ask that is deferred while a lineage is current takes a ticket, which stays open until its completion has run.

MountLineage derives Default and holds a Mutex<usize> counting open tickets, a Condvar named settled, an optional store ask key, and a Mutex<Option<DispatchOutcomes>> for a reply. Mutex and Condvar come from orbital_core_base::sync, and DispatchOutcomes is defined in the crate's resumable module. Debug is implemented by hand so the output shows only the open count.

## Tickets and waiting
Lines: 18-58
ticket takes self as Arc<Self>, bumps the count under the lock and returns a LineageTicket that holds a clone of the Arc. wait_settled is the classic condition variable loop: lock, and while the count is above zero, wait, which releases the lock and sleeps until notified. The loop guards against spurious wakeups. open_tickets reads the count. notify takes the lock and calls notify_all, so waiters look again when something changed without a ticket closing. wait_until takes an impl FnMut(usize) -> bool, a closure the caller supplies, and waits until it returns true for the current count.

```mermaid
sequenceDiagram
participant A as Asking dispatch
participant L as MountLineage
participant P as Page seed
A->>L: ticket
P->>L: wait_settled
A->>L: drop ticket
L->>P: notify_all
```

## Store ask replies
Lines: 59-102
for_store_ask builds an Arc<Self> with the key set and the rest taken from Default using struct update syntax, the double-dot form. store_ask returns Option<&str> with as_deref, which turns Option<String> into Option<&str> without cloning. offer_reply stores the outcomes and wakes every waiter. wait_reply blocks while tickets are open and no reply has arrived. has_reply and take_reply read the reply, and take_reply clones it so every ask that shares the read, EXEC-STORE-7, sees it. wait_offered blocks until a reply exists, whatever the open work.

## Tickets, thread locals and scopes
Lines: 103-153
LineageTicket is a tuple struct wrapping the Arc. Its Drop decrements the count and notifies all when it reaches zero, so closing a ticket is just letting it go out of scope, the RAII idiom.

thread_local! declares two per-thread statics: CURRENT, a RefCell holding the thread's current lineage, and HELD, a RefCell of boxed FnOnce closures. RefCell gives interior mutability checked at run time. hold_until_pass_commits pushes a release closure, and release_held takes the whole list with mem::take and runs each, so a store leg's completion runs after the asking step commits. thread_lineage clones the current lineage. enter_lineage swaps in a lineage with replace and returns a LineageScope holding the old one, and the scope's Drop puts it back. Other kernel files that defer asks call these functions; they are defined elsewhere.
