## What the file is for
Lines: 1-45
This file holds the TraceJournal, the recorder behind the host's dispatch trace. The Host in runtime.rs declares it as a child module with a path attribute, so it is private to that module and its names are visible there only. The first lines import TraceAsk, TraceEntry and TRACE_CAPACITY from the parent with super, plus kernel types from orbital_core for dispatch records, stream sources and the Value type. A static INSTANCE_SEQ of type AtomicU64 gives each journal a number that is unique in the process; an atomic is an integer that threads can update without a lock.

Subscription is a private struct for one live viewer of the trace. It holds an id, the trait names it selected, a cost flag, an optional seed entity id and an mpsc Sender of Values. A Sender is the sending half of a channel: the journal pushes finished trace frames into it and the viewer's stream drains the other half.

TraceJournal is declared pub(super), so only the parent module can name it. Its pub fields are the bounded log, a VecDeque guarded by a parking_lot Mutex, an on flag held in an AtomicBool, an optional file with its path, and a program version counter. The private fields hold the asks recorded per dispatch, a Weak pointer called alive, an instance name, a sequence counter, a next subscriber counter and the list of subscribers in an Arc around a Mutex.

TraceConnection is a small guard struct. Its Drop implementation removes its id from the subscriber list with retain. Because the stream closure holds the connection, dropping the stream drops the connection, and the subscriber disappears. This is the resource guard pattern: cleanup is tied to ownership instead of an explicit close call.

```mermaid
classDiagram
TraceJournal --> Subscription : subscribers
TraceJournal --> TraceEntry : log
TraceConnection --> Subscription : removes
TraceJournal --> TraceAsk : pending asks
```

## Constructor, switches and asks
Lines: 46-102
TraceJournal::new takes the Weak pointer and builds the struct. The instance name joins the process id, the current time in milliseconds and the next INSTANCE_SEQ value, taken with fetch_add and the SeqCst ordering, which is the strongest memory ordering and the simplest to reason about. The collections start empty, and Arc::default and Mutex::default build empty shared containers.

enabled answers whether the journal is recording: either the on flag is set or at least one subscriber exists. wants_cost is true when any subscriber asked for cost, using iter and any. The comment names the execution rule that governs cost, EXEC-COST-1. needs_completion adds a third reason to keep a trace going: asks are still pending for a dispatch that has not finished.

record_ask stores the pair of request and answer for the current dispatch. It first reads the dispatch id the kernel exposes for the asking thread, and a let else returns early when there is none. When the journal is enabled it uses the entry API of a HashMap, entry then or_default then push, to append a TraceAsk. The ask and answer are turned into text with the Debug format, which the runtime.rs comment says shows no credential, random byte or os payload. take_asks removes and returns the list for a dispatch id, with unwrap_or_default for the empty case.

```mermaid
flowchart LR
A[IoRequest] --> B[record ask]
B --> C[pending asks]
C --> D[take asks]
D --> E[TraceEntry]
```

## Opening a trace stream
Lines: 103-179
source takes self as an Arc<Self> and the stream options, and returns a SubstrateSource, which is a boxed closure the stream pump calls over and over. The method first reads the traits option. A match with a guard accepts an array only when every item is a non-empty string, using all and is_some_and, and otherwise yields an empty list.

A chain of if and else if then decides whether the subscription is valid, producing an optional reason string: wrong types for instance or seedEntityId, a cost that is not a boolean, no explicit traits, or an instance name that is not this journal's. An invalid request still returns a stream: it sends a trace-disconnected frame on a fresh channel and returns a closure that yields that item once and then Ended. The caller always gets the same kind of value, and the failure is data on the stream rather than an error return.

For a valid request the code takes the next subscriber id, sends a trace-attached frame carrying the instance, program version and next sequence, and pushes a Subscription. It drops the lock guard explicitly with drop before building the closure. The closure is declared with the move keyword, so it takes ownership of the connection, the Weak host pointer, the instance name and a disconnected flag. Each call polls the receiver with try_recv: an item is returned as Item, an empty channel is Idle while the host is alive, and once the host is gone it emits a single trace-disconnected frame with the reason host stopped and then Ended. The line that borrows the connection keeps it alive inside the closure.

```mermaid
sequenceDiagram
participant V as Viewer
participant J as TraceJournal
participant H as Host
V->>J: source with options
J-->>V: trace attached
H->>J: record
J-->>V: trace item
H->>J: host stopped
J-->>V: trace disconnected
```

## Recording a dispatch
Lines: 180-250
record is called by the kernel's dispatch observer when a dispatch has finished. It takes the asks gathered for that dispatch id and locks the subscribers. If recording is off and nobody listens it returns. Otherwise it asks the record for a seed summary, a tuple of seed, seed entity id and seed traits, and checks whether any outcome carries a cost. The plain outcomes are copies with the cost stripped by without_cost, and these go into the TraceEntry together with the next sequence number, the time, the instance, the program version, the asks and the error.

Two JSON envelopes are built. The plain one wraps the entry in a frame of type trace. The cost one is built only when some outcome had a cost, using bool::then to return an Option, and replaces the outcomes with the full ones that include cost. The expect calls document that these serializations cannot fail.

The subscribers are filtered with retain, which keeps an entry when the closure returns true. A subscriber is selected when its entity filter matches the seed entity and any outcome belongs to its traits, or when the dispatch failed and a seed trait is selected. The item sent is the cost envelope only for a subscriber that asked for cost. The closure returns true for an unselected subscriber and otherwise the result of send, so a subscriber whose receiver is gone is removed in the same pass.

Then, if a trace file is set, the entry is written as one JSON line, with a failure logged by tracing::error instead of raised. The in-memory log is a bounded queue: when its length equals TRACE_CAPACITY the oldest entry is popped, and the new one is pushed. The helper wire turns a serde_json value into the runtime Value type.

Inside the crate, runtime.rs creates the journal in Host::with_persistence, hands weak clones to the dispatch observer, records asks from the completion answerer and the finish function, and exposes the log through the Host's trace methods and the program/live stream of kind trace.

```mermaid
flowchart LR
A[Dispatch record] --> B[TraceEntry]
B --> C[Subscribers]
B --> D[Trace file]
B --> E[Bounded log]
```
