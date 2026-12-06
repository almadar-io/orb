## What this file is for
Lines: 1-30
This file is the host's worker pool for deferred asks, under the rule EXEC-CONC-3. A deferred ask runs on a worker waiting for work and not on a thread started just for it. A worker is started only when every worker is busy, so an ask that blocks never holds another back, and a worker that stays idle for a while ends. The module is pub(crate) in mod.rs, and net_poll.rs and stream_pump.rs both use it.

Job is a boxed FnOnce closure that is Send and static. State holds a VecDeque of jobs, a vector of idle workers, each represented by an Arc of Condvar, and a thread count. It derives Default, so State::default() is an empty state. The comment on idle explains the order: the worker that waited last is on top, so new work goes to it, and workers left at the bottom time out. Workers pairs a Mutex of State with the idle duration, and IDLE_FOR is thirty seconds.

## Submitting and working
Lines: 27-88
new makes an Arc of Workers. shared uses a function-local static OnceLock so there is one pool for the process, shared by every kernel and guest host in it.

submit takes self as &Arc<Self>, so it can clone the Arc for a new thread. It locks the state, recovering from poisoning with PoisonError::into_inner, and pushes the boxed job. If an idle worker exists, it is popped and notified, and the call returns. Otherwise it increments the thread count, drops the lock and starts a thread named os-worker that runs work. If the spawn fails it takes the lock again, decrements the count, and only when no thread is left does it remove the job and return the error. If other workers exist they will pick the job up later.

work is the worker loop and takes self by Arc. It holds the lock while it looks for a job. When it pops one, it releases the lock, runs the job under catch_unwind with AssertUnwindSafe, logs a panic and goes on, so one panicking job does not kill the worker. When there is no job, it creates its own Condvar, pushes it on the idle stack and waits with wait_timeout, which gives the guard back. After waking it removes its own entry by pointer equality with Arc::ptr_eq, and if the wait timed out with an empty queue it decrements the thread count and exits. A test-only threads method reads the count.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Idle : queue empty
Idle --> Running : notified
Idle --> [*] : timed out
```

## The tests
Lines: 90-194
The tests cover the design. A job runs on a worker. Fifty jobs one after another reuse one worker, checked by the thread count, after waiting for the idle list to be non-empty. Eight jobs that block on a shared gate all start at once, which shows a blocked job never holds another back. An idle worker ends after a short timeout. Under steady light work the extra workers from a burst end while one stays. Finally, a job that panics leaves its worker working, proven by running a second job after it. net_poll.rs and stream_pump.rs submit their jobs here.
