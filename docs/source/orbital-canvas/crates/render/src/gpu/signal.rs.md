## What this file is for
Lines: 1-24
This module is a one-shot channel that also works as a future, so a wgpu callback can be awaited both natively and in the browser. It lives in the gpu operator host and its items are pub(super), so only the parent gpu module and its siblings can use them.

The shared State struct is generic over T. It holds an optional value, a closed flag and an optional Waker. Sender and Receiver are tuple structs that each wrap the same Arc of a Mutex of State. A Mutex guards the state and an Arc shares it. The function signal builds one state and hands back the pair, cloning the Arc once.

## Sending and dropping
Lines: 25-41
The method send takes self by value, so a sender can send exactly once, because the move consumes it. It locks the state, recovering from a poisoned lock with unwrap_or_else and into_inner, then stores the value.

Sender implements Drop. When the sender goes away, with or without a send, it marks the state closed and wakes any waiting task. Drop is the language hook that runs at the end of a value's life, which makes the closed flag reliable without the caller doing anything.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Sent : send
Empty --> Closed : sender dropped
Sent --> Taken : poll
```

## Receiving as a future
Lines: 42-69
The method settled returns true when a value was sent or the sender went away, and it is compiled only for non-wasm targets, through a cfg attribute, because only the native polling loop needs it. Dropped is an empty marker struct for the case where the sender left without sending.

Receiver implements Future with Output being a Result of T or Dropped. The poll method takes a pinned self. It returns Ready with the value taken from the state, or Ready with an error if closed, and otherwise stores a clone of the task's waker and returns Pending. The waker is how the sender's drop or later code resumes the awaiting task.

```mermaid
sequenceDiagram
participant T as Task
participant R as Receiver
participant S as Sender
T->>R: poll
R->>T: Pending
S->>R: send value
R->>T: wake
T->>R: poll
R->>T: Ready
```

In the crate, the io module imports Receiver, and its drive function loops on settled. The submit file, defined elsewhere, creates a pair for each wgpu callback it awaits.
