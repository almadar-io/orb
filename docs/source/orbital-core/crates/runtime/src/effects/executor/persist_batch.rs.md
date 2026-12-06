## What this file is for
Lines: 1-7

This file handles runs of persists and persist batches. It is a child module of the executor and adds methods to EffectExecutor. The single persist in persist.rs sends one write at a time. Here, consecutive persist effects of one transition are grouped, prepared, and sent to the store as a single batch when the store supports conditional writes, which saves round trips to a host.

It starts with a use of everything from the parent, which brings in the types from persist_types such as PersistPrep, PreparedWrite, RunRows and BatchOp.

## prepare_push
Lines: 6-124

prepare_push decides how one evaluated persist reaches the store. It returns a PersistPrep enum: Push with a prepared conditional write, Refused with a failed result because a check failed before any I/O, or Legacy for the old read then write path. It has a local closure called legacy that logs the reason at warn level and returns the Legacy variant, so each early exit says why in one line. A second closure called refuse builds a failed result and attaches a code if there is one, boxing it.

The function builds the scope, strips intrinsic fields, applies defaults, and computes derived fields. A derived failure is refused with the derived-failed code, and a store failure is refused plain. Then a match on the operation chooses the shape of the write. A read is always legacy. A create or upsert needs a row id in the data, an upsert with update rules goes legacy, and a create check failure is refused. An update or delete resolves its row id, refuses a missing key with the no-row-key code, goes legacy for a ruled field or for a guard that cannot be written as a predicate, and otherwise builds the RowWriteOp with its guard. The match returns a tuple, and let-else statements make the early exits read in a flat way.

```mermaid
flowchart LR
A[prepare_push] --> B{outcome}
B -->|conditional write| C[Push]
B -->|check failed| D[Refused]
B -->|store cannot| E[Legacy]
```

## finish_push and execute_persist_run
Lines: 126-226

finish_push turns the outcome the store gave for a prepared write into an EffectResult, by calling outcome_value, defined in persist.rs. It logs success or failure and attaches the code if one was set.

execute_persist_run is the public method that runs consecutive top-level persist effects as a write run. On a client, or with no persistence, it just runs each effect with execute. Otherwise it allocates a vector of optional results, one per effect, a list of pending prepared writes, and a RunRows view. For each effect it matches with let-else on the persist variant; a non-persist effect flushes the pending writes first and runs normally, which keeps the effects in order.

For a persist, it resolves the data, and then prepare_push decides. A Push joins the pending list, a Refused result is stored at once, and Legacy flushes the pending writes and runs the single persist path. At the end it flushes again and zips the results with the effects. A result that was never filled in becomes a failure that says the persist was never run, through unwrap_or_else, so no slot is left empty.

## flush_writes
Lines: 228-276

flush_writes sends the pending writes as one batch with the Stop failure mode, meaning the batch halts at the first failure. A while loop repeats because, as the comment on execute_persist_run says, a persist failure is a handled outcome, so after a failure the rest of the run is sent again as a new request. A match on the store's answer has four arms. None means the store cannot batch, so each pending write goes through persist_resolved. An error fails every pending effect. An empty outcome list is a host error. A normal answer pairs the outcomes with the first writes, drains those from the pending list with drain and zip, and finishes them. The unmatched writes stay pending and go around the loop again.

## do_persist_batch, parsing and checking
Lines: 278-416

do_persist_batch runs a persist batch effect, a list of operations written as tuples. It evaluates the ops expression, requires an array that is not empty, and parses each tuple. The action name decides the tuple length through a match: create, delete and upsert take three items and update takes four. A bad shape or an unknown action fails with a message. Each valid tuple becomes a BatchOp.

Two closures help: op_effect builds the persist effect for one op, and batch_failure logs and builds a failed result that names the operation and its index with with_batch_failure. Then every op goes through prepare_push before anything is written. A refusal fails the batch right away, so no op writes if a local gate fails. If any op comes back Legacy, the batch is not pushable and the code leaves the loop.

## Atomic batch and compensation
Lines: 418-543

If every op is pushable, the code sends one batch with the Atomic mode. A store error fails the batch. For a normal answer it finishes each op, skips those rolled back, and fails the batch at the first op that did not execute. It also checks that the host answered one outcome per operation. On success it returns batch_summary with the list of completed operations.

When the store cannot batch atomically, the code applies the ops one by one through persist_resolved. For each op it first reads the pre-image of the row, so a later failure can compensate. On a failure it walks the applied ops in reverse and restores each: a created row is deleted, an updated or upserted row is restored from its pre-image, an upsert that made a new row is deleted, and a deleted row is recreated. A comment notes this is not isolation, since a concurrent reader may see the intermediate rows. A failed compensation is logged and the batch still reports the original failure.

The run module of the executor calls execute_persist_run and do_persist_batch when it meets persist effects. The store traits, write_batch and the outcome types are defined in the parent file and in the row_query module.
