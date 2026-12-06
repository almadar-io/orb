## What this file is for
Lines: 1-85
This is a test module of the kernel. It checks log levels. A store-bound fetch or persist whose step suspends on host I/O must log a suspend at debug level and never an error, while a real store failure still logs an error.

The setup builds a port with bind_store, which binds the entity Ticket to a store driver named Rows. bound_executor builds an EntitySourceHandler from the port, with default empty tables, and installs it as both the fetch handler and the persistence handler of an EffectExecutor::server(). fetch_of and delete_of build the effects. run_logged runs one step on the port with a journal and captures log lines through capture_lines, which comes from the set_eval_failure_tests module. errors filters captured lines that start with ERROR.

```mermaid
flowchart LR
A[run_logged] --> B[run_step]
B --> C[executor.execute]
C --> D[captured lines]
D --> E[errors filter]
```

## Suspend versus failure
Lines: 87-176
The first two tests run a fetch and a delete with an empty journal. The step suspends, so no error line appears and a debug line says Fetch effect suspended or Persist effect suspended. The controls journal an answer carrying a store down error, and the step logs exactly one error line naming the effect and the cause.

The diverged replay tests record a different delete than the one the step makes. The step logs an error and never the word suspended. The gap-coded test adds that the error names the divergence with the text the replayed step asked for and not the awaiting host I/O string. The assert macros print the captured lines as the failure message.

## Batches replayed to the end
Lines: 178-315
batch_of and bound_batch_of build a PersistBatch effect from a list of ids, converting a JSON array with from_json_value. replayed_to_the_end runs a step up to eight times. Each time, it takes the pending requests, answers each one with a fabricated answer using a match, appends the exchange to the journal and runs again, until nothing is pending. This simulates a host answering asks one round at a time. replayed_store_to_the_end does the same and also takes asks that went to the store driver, chaining two iterators.

The tests show a one-op and a two-op batch replayed with each answer succeed, for a plain entity, for a store-bound entity, and for one with full write capabilities.

## Compensation and how the crate uses it
Lines: 317-346
A batch whose ops only await host I/O is never compensated and never logged as an error. The final control journals a create that fails with disk full for the second op, and the batch result is failed with that message, because the host really refused. The tests protect the logging in the fetch, persist and batch paths of the entity source handler and the effect executor; nothing outside the test build uses this file.
