## What this file is for
Lines: 1-47

This file is the framework-free performance instrumentation for the runtime: a timing ring buffer plus mark and measure helpers. The header says React hooks that consume it live elsewhere and read the same ring. Everything is gated behind a logger namespace, so production builds at warning level or above skip the work.

It imports createLogger and isLogLevelEnabled from the logger package. PERF_NAMESPACE is the string almadar:perf:canvas and log is a logger for it. PerfDetailValue is a union of string, number, boolean, null and undefined, and the comment says it replaces an earlier open record type. PerfDetail is an interface with a readonly index signature, a key of any string mapping to those values. PerfEntry has a name, durationMs, ts and optional detail, all readonly.

## The ring and notifications
Lines: 38-87

RING_SIZE is 50. The module keeps an array ring and a write index. push appends until the ring is full, then overwrites at the write index and advances it with modulo, which makes a fixed-size circular buffer. Subscribers live in a Set of callbacks, with a revision counter and a cached snapshot with the revision it was taken at.

scheduleNotify uses a flag and queueMicrotask, so many pushes in one tick produce one notification: when the microtask runs it clears the flag, increments the revision, and calls each subscriber. isEnabled is true when the debug level is enabled for the namespace, or when a global flag named __ALMADAR_PERF__ is true, read through a cast of globalThis. The comment says the flag enables timing and aggregation without per-entry debug lines. isVerbose checks only the namespace. now uses performance.now if available, else Date.now.

## Timing functions
Lines: 89-140

perfStart returns negative one when disabled. Otherwise it places a performance mark in a try block that ignores errors and returns the current time as an opaque token. perfEnd returns early when the token is negative or the gate is off, computes the duration, marks and measures inside a try, pushes an entry, aggregates the duration into a bucket, and logs a lazy debug line when verbose.

perfTime is generic: it takes a name and a synchronous function and returns the function's result, using try and finally so the end is recorded even if the function throws. perfTimeAsync does the same with await. perfGauge records a plain number, such as a queue depth, into the summary when enabled.

```mermaid
flowchart LR
A[perfStart] --> B[perfEnd]
B --> C[ring]
B --> D[buckets]
C --> E[subscribers]
```

## Aggregation and summary
Lines: 142-181

PerfBucket holds a count, total and max. A Map of buckets is keyed by name, and a nullable interval handle is kept. aggregate updates an existing bucket or creates one, and starts a five second interval on first use. The handle is unref'd when it is an object with an unref method, so the timer does not keep a Node process alive. dumpSummary builds rows with rounded totals, averages and maxima, sorts by total descending, logs one warning line named PROFILE summary with the rows as JSON, and clears the buckets. A warning level keeps the line visible under quiet log settings, since the probe is opt-in.

## Snapshots and the store
Lines: 183-222

getPerfSnapshot returns a copy of the ring in insertion order, joining the slice after the write index with the slice before it once full. getSnapshot caches it by revision, so repeated reads between pushes return the same object, which is what useSyncExternalStore expects. subscribe adds a callback and returns an unsubscribe. pushPerfEntry accepts a prepared entry, for example from a React profiler callback. clearPerf empties the ring and notifies.

perfStore is a const object with subscribe and getSnapshot, the pair a React hook consumes. The ui index re-exports all public names, and the React side reads this ring.

```mermaid
sequenceDiagram
participant Code
participant perf
participant Hook
Code->>perf: perfStart and perfEnd
perf->>perf: push to ring
perf->>Hook: notify in microtask
Hook->>perf: getSnapshot
```
