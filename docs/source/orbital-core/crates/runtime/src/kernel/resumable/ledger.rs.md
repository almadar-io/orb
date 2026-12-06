## What this file is for
Lines: 1-33
This file holds the bookkeeping of one step of a resumable dispatch: the requests the step made, the answers it got, and the ledger it keeps while it is replayed. It sits in the resumable module and imports the parent's names with a glob import.

Exchange is a struct pairing an IoRequest with an IoAnswer. Its fields are visible only inside the resumable module, while the struct and its constructor are visible to the crate. This is visibility control with pub(super) and pub(crate). ReadCache is a type alias for a HashMap keyed by an entity type and id pair, holding an optional shared row, where None means the host said the row is absent.

StepEnd is what a replayed step leaves behind: its read cache, its journal of exchanges, the requests it still waits on, store asks, and an optional ResumeError when the step disagreed with the journal.

```mermaid
flowchart LR
A[StepLedger] --> B[Exchange]
A --> C[ReadCache]
A --> D[Claimed]
A --> E[StoreAsk]
A -->|ends as| F[StepEnd]
```

## Store asks and claimed entries
Lines: 35-82
StoreAsk describes a row ask on an entity bound to a store-driver orbital. Such an ask is never sent to the host: the driver answers it in the kernel. It derives Debug, Clone and PartialEq, so tests can compare asks. EnsureIndexes carries the declared index paths sent once to the driver.

Claimed tracks which journal entries a step has used. It keeps a prefix counter for in-order claims, which costs no allocation, and a vector of indices claimed ahead of the prefix when a keyed call is answered out of order. claim either records an out-of-order index, or advances the prefix and then absorbs any ahead entries that have become contiguous, using swap_remove. The type derives Default so it starts at zero.

## The step ledger and helpers
Lines: 84-125
StepLedger is the mutable state of a step in progress: its thread id, the read caches at the start and now, the journal, the claimed set, the pending asks, store asks, a set of keys, a blocked flag, and any divergence. Asks is an alias for a SmallVec with room for one request, so the common single ask does not allocate.

request_entity matches on an IoRequest and returns the entity it addresses, borrowing a string slice from the request. The lifetime is tied to the input by elision. For a batch it takes the first operation's entity.

number_requests consumes the asks and gives each the next id from a counter passed by mutable reference, building PendingRequest values in issue order.

## Constants and the Asked enum
Lines: 127-144
AWAITING_HOST is the error a handler returns when a step cannot yet get an answer. The NO_ constants are messages for hosts that do not answer page facts, tabs, prompts or embeddings. CALL_CANCELLED is the cancelled-call message.

Asked is a three-variant enum: Direct, meaning the port passes straight through, Answer carrying an IoAnswer, and Withheld, meaning no answer yet. Every ask method in the sibling files matches on it.

The module file re-exports these items to the rest of the crate; the replay logic that fills the ledger lives in sibling files.
