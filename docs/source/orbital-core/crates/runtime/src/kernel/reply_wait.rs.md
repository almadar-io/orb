## What this file is for
Lines: 1-16
This file supports program/dispatch with a reply into a guest (EXEC-CONC-7). A caller waits for an outcome that the guest reaches later, in any of its dispatches. The call is answered by the first emit of one of the wanted events whose payload carries the same match value. The file defines a waiter, a handle that unregisters it, and two kernel methods.

ReplyWaiter is a crate-visible struct holding the wanted GuestReply, a Mutex<Option<(String, Value)>> for the answer, and a Condvar named ready. The mutex and condition variable come from orbital_core_base::sync. Together they are the usual pattern for waiting on a value another thread will set.

## ReplyWait
Lines: 18-44
ReplyWait holds an Arc to the waiter and an Arc to the shared list of waiters. Its wait method takes a Duration and returns Option<(String, Value)>. It computes a deadline, locks the answer, and loops while there is no answer: it returns None when the deadline passed, otherwise waits on the condition variable with wait_for for the remaining time. The loop handles spurious wakeups and the timeout together. It finally clones the answer out.

The Drop implementation removes this waiter from the shared list with retain and Arc::ptr_eq, so a wait is unregistered whether it was answered, timed out or its dispatch failed. This is the RAII idea: cleanup tied to the value's scope.

```mermaid
sequenceDiagram
participant C as Caller
participant K as Kernel
participant G as Guest dispatch
C->>K: await_reply
K->>C: ReplyWait
G->>K: offer_replies
K->>C: event and payload
```

## Kernel methods
Lines: 46-79
await_reply creates a waiter with the wanted reply, registers it in the kernel's reply_waiters list, and returns a ReplyWait. offer_replies takes the outcomes of a finished dispatch. If nobody is waiting it returns at once. Otherwise it builds an EventResponse from the process results with from_process_results, walks the emitted events, and for each emitted event with a payload tests every waiter: the event name must be in the waiter's list of events and the payload's field must equal the wanted value. A let else skips events with no payload.

The first match is stored, only if the waiter has no answer yet, and the condition variable is notified. Before storing, the payload goes through redact_sealed_payload, defined elsewhere, so a sealed field reaches the caller as its stub. The waiters are cloned out of the lock before iterating, which avoids holding the list lock while taking each waiter's own lock. The dispatch code in other kernel files calls offer_replies after a dispatch ends; GuestReply is defined in the resumable module.
