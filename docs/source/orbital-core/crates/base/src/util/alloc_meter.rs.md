## What this file is for
Lines: 1-43
This file is the kernel's counting allocator. A binary installs CountingAlloc::thread_only(System) as its global allocator and reads the current thread's counts, which is how a step's cost is measured (the comment cites EXEC-COST-1). A pin test installs CountingAlloc::with_totals(System) and also reads process-wide totals, which cost shared atomics on every allocation. It sits in the util module of the base crate, below the cost module that consumes it.

CountingAlloc<A> is a generic struct wrapping any inner allocator A plus a bool saying whether to keep process totals. Two const fn constructors, thread_only and with_totals, let the value be built in a static, which a global allocator must be. A const fn can run at compile time.

The statics follow: INSTALLED is an AtomicBool, ALLOCS and BYTES are AtomicUsize, and LIVE and PEAK are AtomicIsize, a signed type because live bytes could be momentarily negative when a thread frees what another allocated. Two thread_local Cells hold per-thread counts and per-thread held bytes. A thread local is initialized const here, so reading it never allocates, which matters inside an allocator.

```mermaid
flowchart LR
A[CountingAlloc] --> B[count]
B --> C[THREAD_COUNTS]
B --> D[THREAD_HELD]
B --> E[atomic totals]
```

## Per-thread held bytes and peak windows
Lines: 44-96
ThreadHeld records the live bytes this thread allocated and not freed, and the highest mark since the last restart. thread_held reads it with try_with, which returns an error instead of panicking when the thread local is being torn down, and unwrap_or_default covers that case. restart_thread_peak moves the peak mark.

PeakWindow measures the most a thread held above what it held when a span opened. open stores the starting live bytes and the outer peak, then restarts the peak at the current live bytes. close reads the peak, gives the enclosing window the higher of the two marks, and returns the difference as u64 with try_from, falling back to zero. Windows therefore nest correctly. The cited rule is P-049. installed reports whether a binary declared its counting allocator. thread_grow adds to the live count and raises the peak.

## Totals, counts and the release hook
Lines: 97-158
AllocTotals holds process-wide counts of allocations, bytes requested, live bytes and the peak. AllocCounts holds one thread's allocations and bytes, and its since method subtracts an earlier reading from the same thread. totals reads the atomics with Ordering::SeqCst, the strongest memory ordering, which is fine for infrequent reads. reset_peak restarts the global peak, thread_counts reads the thread's counts.

RELEASE is a OnceLock holding a plain function pointer. A binary whose allocator keeps freed pages in its own way, such as mimalloc, calls set_release once to say how to give pages back to the operating system, and declared_release returns it. The comment says the host's memory release asks this hook instead of the system allocator. declare_installed flips INSTALLED so readings are known to be real.

## The native cost meter
Lines: 159-189
native_meter returns an optional Arc of a trait object, dyn crate::cost::CostMeter. The cost module is defined elsewhere. The cfg attribute removes this code on wasm32. It returns Some only if the binary installed the counting allocator, using bool::then, so a host without one reports no cost rather than zeros.

NativeMeter is a unit struct implementing the CostMeter trait. now_ns reads the monotonic clock from time_util, allocations returns the thread's counts, held returns the live and peak bytes as i64, and restart_peak calls restart_thread_peak. Casting to a trait object with as lets callers hold the meter without knowing its concrete type.

```mermaid
classDiagram
CostMeter <|-- NativeMeter
NativeMeter --> ThreadHeld : held
NativeMeter --> AllocCounts : allocations
```

## The GlobalAlloc impl
Lines: 190-233
count is marked inline(always). When totals are on it bumps ALLOCS and BYTES with fetch_add, adds to LIVE, and raises PEAK with fetch_max, all with Ordering::Relaxed since only the counts matter. It always updates the thread's held bytes and counts.

The impl of GlobalAlloc is unsafe, because the trait is unsafe: implementors promise the allocator behaves correctly. The SAFETY comment explains that every call forwards to the wrapped allocator with the caller's own arguments and counting only touches atomics and const-initialized thread locals, which never allocate, so the allocator cannot recurse into itself. alloc counts then forwards, dealloc reduces the live counts then forwards, and realloc counts the new size and the signed growth, so a realloc counts as one allocation.

## Tests and how the crate uses this
Lines: 234-373
The tests share a static Mutex called SERIAL so they do not disturb each other's global counters. They check that allocations, bytes, live and peak are counted with a realloc as one, that a thread's peak sees a block freed inside the window, that nested PeakWindows keep the outer peak, that another thread's blocks do not move this thread's peak or counts, that thread_only leaves totals alone, and that reset_peak restarts the mark. The allocator is driven directly with Layout, inside unsafe blocks.

Binaries in the workspace install CountingAlloc as the global allocator and call declare_installed, and the cost module reads it through native_meter. Those callers are defined elsewhere.
