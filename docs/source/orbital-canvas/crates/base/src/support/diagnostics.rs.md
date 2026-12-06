## What this file is for
Lines: 1-9
This module logs mapper gaps. A mapper gap is a drawable or prop that the native mappers cannot paint. The module comment says each gap is logged once per key, process-wide, so a scene that is mapped every frame does not flood the log. NS is a constant string naming the tracing target.

## The global set and logging
Lines: 8-22
GAPS is a static OnceLock around a RwLock around a HashSet of Strings. A static lives for the whole program. OnceLock is a cell that is filled the first time it is used, and RwLock lets many readers or one writer in. gap_once takes a key and a detail, asks first_sighting whether the key is new, and if so writes a warning with the tracing macro, giving the target, the key as a field and the detail with the percent sign, which formats it with Display.

first_sighting initializes the set with get_or_init and Default::default, takes the write lock, and inserts the key. HashSet insert returns true only when the value was new, so the result is the answer. If another thread panicked while holding the lock, the lock is poisoned; unwrap_or_else with into_inner recovers the guard and carries on, so logging never panics.

```mermaid
flowchart LR
A[gap once] --> B[first sighting]
B --> C[GAPS set]
A --> D[tracing warn]
```

## Test and how the crate uses it
Lines: 23-40
The test checks that the same key is logged once and that a different key is logged. The mappers elsewhere in the crate call gap_once when they meet something they cannot draw, so the warning appears once for each kind of gap.
