## What this file is for
Lines: 1-43
This file holds the one pump that runs every keyed substrate stream, a rule cited in the header as EXEC-QUEUE-13. A stream is polled on a worker from the Workers pool whenever its source may have an item, and never gets a thread of its own. The header states the contract. A source answering Idle is asked again after POLL_AGAIN, which is 16 milliseconds. One answering Waiting is asked again only when its producer calls wake_streams, or after WAIT_AT_MOST of five seconds. Each stream has at most one poll in flight, and a poll delivers items in order before the next begins, so order is kept and a slow delivery holds back only its own stream.

StreamSource is a type alias for a boxed FnMut returning StreamPoll, with Send and a static bound. FnMut because a source keeps state between calls. StreamPoll and Completions are defined in completion.rs. Stream is the pump's record of one stream: an id, the completions handle, the key, a lease number, the call site, the source in an Arc Mutex of an Option, a due time, a woken_at epoch, and busy and done flags. Pump holds the vector of streams, an epoch counter and a signalled flag, and derives Default. StreamPump pairs a Mutex of Pump with a Condvar.

## The shared pump and its loop
Lines: 44-122
StreamPump::shared uses a function-local OnceLock to create the pump once, and starts a thread named stream-pump that runs it. lock hides the poisoned-mutex case by taking the inner guard. add pushes a stream and wakes the loop. wake_all bumps the epoch, sets signalled and notifies.

run is the scheduler. It holds the lock, and each round removes finished streams with retain, then walks the rest. A stream that is not busy is started when its woken_at is older than the current epoch or its due time has come: it is marked busy, gets the epoch, and a PollJob is built with cloned Arcs and submitted to a worker. If the submit fails the busy flag is cleared. Streams that are not due lower the next wake time. The loop then clears signalled and waits on the condition variable with wait_timeout_while, which hands the guard back so the same lock continues. Because the guard is moved in and returned, the borrow rules are met without releasing the mutex by hand.

finish is called when a job ends. It clears busy, then either sets a new due time or marks the stream done, and wakes the loop.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Busy : due or woken
Busy --> Idle : poll answers again
Busy --> Done : stream over
Done --> [*]
```

## Polling one stream
Lines: 124-179
PollJob carries everything one poll needs, owned, so it can move to a worker. run wraps the poll in catch_unwind with AssertUnwindSafe. If the source panics, the job logs it, claims the current lease and delivers a Crashed error to the asker, and then tells the pump the stream is over. Catching a panic here keeps a bad source from killing a pooled worker thread.

poll locks the source and loops. It first checks the lease is still current, so a cancelled key stops it. It then matches the source's StreamPoll. Item is delivered as a message and the loop continues, or stops if delivery says the stream is gone. Idle returns the 16 millisecond delay and Waiting returns the five second cap. Ended ends the stream and Failed delivers an Invalid error. The return type Option of Duration means None for over, which finish translates.

```mermaid
sequenceDiagram
participant P as pump
participant W as worker
participant S as source
participant C as completions
P->>W: submit poll job
W->>S: call source
S->>C: deliver item
W->>P: finish with delay
```

## Opening a stream and waking
Lines: 181-202
open is the crate-visible entry. It gets the shared pump, takes the next id from a static AtomicU64 and adds a new Stream with due set to now, so the first poll comes at once. wake_streams is the public function a producer calls to make waiting streams poll again. Other modules in the crate that hold streams, such as the os watch implementations and listeners, call open with their source closure.
