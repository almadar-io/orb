## What this file is for
Lines: 1-24
This is the host's single socket poller, compiled on unix only, and private to the os_host module. Its job is to let a keyed read wait until a socket is readable without holding a thread. Only when data, end of stream or an error is waiting does the read run on a worker from the Workers pool, which lives in workers.rs. An idle connection therefore costs no thread. net.rs calls it from recv_later.

The imports show the pieces. The mio crate supplies Poll, Events, Interest, Registry and Token, and SourceFd lets a raw file descriptor be registered. Job is a type alias for a boxed closure: Box of dyn FnOnce with Send and a static lifetime bound. FnOnce because the job runs exactly once, Send because it moves to another thread, and static because it owns everything it uses. A Waiter pairs the socket with its job. NetPoll holds a mio Registry, a Mutex around a HashMap from Token to Waiter, and an atomic counter that makes the next token.

## The shared poller and registering a wait
Lines: 25-52
NetPoll::shared returns an Option of a static reference to an Arc. Inside, a function-local static OnceLock initialises the poller the first time it is called. The closure uses the question mark inside get_init, since it returns an Option: creating the Poll, cloning its registry, building the Arc and starting a thread named net-poll that runs the loop. If the system refuses a poller, an error is logged and the result is None, and callers then run each read on a worker at once. The thread gets its own clone of the Arc, which is how the loop owns the NetPoll while the program also holds it.

when_readable takes a socket and a job. It makes a token from the counter with relaxed ordering, which is enough because only uniqueness matters. It locks the map, using unwrap_or_else with PoisonError::into_inner so a panic in another thread does not poison the poller forever, inserts the waiter, and registers the raw fd for READABLE interest. If registering fails, the waiter is removed and the error returned. The lock is kept through the register call so the loop cannot see an event for a token before its waiter is inserted.

```mermaid
flowchart LR
A[when_readable] --> B[waiting map]
A --> C[mio registry]
C --> D[run loop]
D --> E[Workers submit]
```

## The poll loop
Lines: 54-75
run takes self as Arc<Self>, so the method consumes one counted reference, and a poll by value. It allocates an Events buffer of 256 and loops. poll blocks with no timeout. An interrupted error is retried and any other error stops the poller with a log line. For each event the loop removes the waiter for the token from the map, deregisters the descriptor, drops the socket clone and submits the job to Workers::shared. A failed submit is logged. Dropping the socket before running the job is deliberate: it was only a clone to watch with, and the job reads on its own handle.

## The tests
Lines: 77-122
The tests build a connected pair over loopback with a helper. One shows a read waits while nothing is sent, then runs after a byte is written. Another shows data that arrived before registration still triggers the job, which holds because mio on unix is level based here for the registration. The last shows the peer closing makes the socket readable, so end of stream wakes the job. Each test passes a closure that sends on an mpsc channel and uses recv_timeout to check timing.

Elsewhere in the crate, only net.rs reaches this file through NetPoll::shared and when_readable, on unix builds.
