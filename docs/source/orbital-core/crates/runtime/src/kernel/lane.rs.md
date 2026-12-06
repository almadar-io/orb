## What this file is for
Lines: 1-21
This module is the kernel's one dispatch lane. A dispatch holds the lane from its entry to its commit, and that includes the time it is parked on an unkeyed ask. Every other dispatch entry waits in arrival order, like customers taking a ticket at a counter.

The file starts with a doc comment that states the re-entry rules. A call that carries the holder's turn re-enters while the holder runs, and is refused with KernelError::LaneHeldByParkedDispatch while the holder is parked, because it would otherwise wait on itself. KernelError is defined elsewhere in the kernel module. LaneTurn is the ticket number wrapped in a tuple struct, a newtype, which gives a plain u64 its own type so a ticket cannot be mixed up with other numbers. It derives Clone, Copy, Debug, PartialEq, Eq and Hash.

The imports show a portability idea. Mutex, Condvar and ThreadKey come from orbital_core_base::sync instead of std, so the same code can run on hosts where std threads are shaped differently. The cfg attribute pulls in the std prelude when the std feature is off.

## State and statistics
Lines: 22-70
LaneState is a private struct that holds everything under one mutex: the next ticket to hand out, the ticket now being served, whether the lane is held, the thread running the holder, a nesting depth, the parked event name, the thread answering a parked ask, and a map of waiting tickets to condition variables. It derives Default, so a fresh lane starts at ticket zero and not held. The wakes field exists only under cfg(test), which shows conditional compilation removing a field from release builds.

Option expresses absence: running_on is None while the holder is parked, and parked is Some(event) only while an ask is open. Option is an enum with Some and None, and the compiler forces the caller to handle both.

TurnStats is a Copy struct of counters: entries, waits, and nanoseconds waited, held and parked. The two clock_ns functions are selected by cfg. With std on a non-wasm target it reads a monotonic clock, otherwise it returns 0, so the statistics are simply zero where there is no clock. DispatchLane wraps a Mutex of LaneState.

```mermaid
flowchart LR
A[DispatchLane] --> B[LaneState]
B --> C[TurnStats]
B --> D[LaneTurn]
B --> E[Condvar map]
```

## Entering the lane
Lines: 71-143
DispatchLane has small readers: running says whether a dispatch is active or someone waits, and turn_stats copies the counters out. Locking returns a guard that unlocks when it goes out of scope, which is the ownership idea called RAII.

enter takes self as Arc<Self>, so the guard it returns can keep its own clone of the lane. It returns Result<LaneGuard, KernelError>. First it checks the re-entry cases. If the lane is held and the caller is on the thread answering the parked ask, or carries the holder's turn, or runs on the holder's own thread, it bumps the depth and returns a non-outer guard. If the holder is parked in the turn-carrying case it returns the LaneHeldByParkedDispatch error instead.

Otherwise it takes a ticket from next. If the lane is held or it is not that ticket's turn, it creates a Condvar, stores it in waiting under its ticket and loops on turn.wait until the lane is free and serving equals its ticket. The loop guards against spurious wakeups. Then it records the wait time with saturating_sub, which clamps at zero instead of panicking on overflow, and becomes the holder.

```mermaid
stateDiagram-v2
[*] --> Free
Free --> Held : enter
Held --> Parked : park
Parked --> Held : resume
Held --> Free : release
```

## Release and the guard
Lines: 144-210
release is private. It adds the held time and the parked time to the stats, clears every holder field, advances serving by one, and calls notify_one on the condition variable of only the next ticket. That is the point of keeping a map of condvars: one waiter wakes, not all of them.

LaneGuard holds an Option of the Arc lane, the turn, and an outer flag. The accessors turn and is_outermost are pub(crate), visible only inside the crate. park consumes self by value, so the guard cannot be used afterward. If it is the outermost guard at depth one, it records the event, clears the running thread, and returns a LaneHold; otherwise it just decrements the depth and returns None.

The Drop implementation for LaneGuard decrements depth and releases the lane when depth reaches zero and nothing is parked. Taking the Option with take() makes the drop do nothing for a guard whose lane was already moved out.

## Holds and scopes
Lines: 211-272
LaneHold is the lane kept by a parked dispatch, detached from any thread. It is public, because it travels inside the continuation of a parked dispatch. answering marks the current thread as the one answering the ask and returns an AnsweringScope. resume consumes the hold, calls expect on the Option (a panic here would mean a bug, since the hold is only taken once), binds the lane to the resuming thread, adds the parked time and returns an outermost LaneGuard.

AnsweringScope is another RAII value. Its Drop clears answering_on, but only if it still names this thread. Dropping a LaneHold that was never resumed releases the lane, so an abandoned continuation cannot block the queue forever.

```mermaid
classDiagram
LaneGuard --> LaneHold : park
LaneHold --> LaneGuard : resume
LaneHold --> AnsweringScope : answering
```

## Keyed parks
Lines: 273-322
KeyedParks tracks the keys of keyed calls whose asking dispatch is parked without the lane. It holds a Mutex of a HashMap from key to count, plus a Condvar. hold takes Arc<Self> and a Vec of keys, increments each count and returns a KeyedHold. wait_settled blocks while the key is still in the map, so a completion for that key waits until the asking dispatch has ended, as EXEC-CONC-1 requires.

KeyedHold implements Drop: it decrements each count, removes keys that reach zero, and calls notify_all. Counting rather than a boolean lets several parked dispatches wait on the same key.

## Tests and how the crate uses this file
Lines: 323-405
The test module checks the statistics with real threads and sleeps, an uncontended control, arrival order across twelve queued entries, that a release does not wake every waiter, and that a late entry runs at once. queue_behind_a_holder is a helper that spawns threads and spin-waits with yield_now on the ticket counter.

The rest of the kernel imports DispatchLane, LaneGuard, LaneHold, LaneTurn, KeyedParks and the stats; the dispatch code in other files is defined elsewhere, and this file only supplies the lane they use.
