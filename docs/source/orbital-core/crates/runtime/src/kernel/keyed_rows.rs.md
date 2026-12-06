## What this file is for
Lines: 1-40

This file handles rows addressed by a listener's per clause, rules EXEC-STEP-1a and 1b: resolving the key, creating a row on first use, and dropping a row once it is quiet. A trait that listens with a per key keeps one instance per key, called a keyed row.

DeferredAsk records a keyed ask a row's step deferred and the host has not completed, with its routes, call and sequence number. RowDrop is a drop a delivery owes after its step, with the default row, trait name, row and a settled flag; its visibility pub(in crate::kernel) limits it to the kernel module tree. ROW_FRAME_SEPARATOR is a control character constant. memory_scope returns a Cow of str: borrowed when the trait is not keyed, owned from format when it is, the usual way to avoid allocating in the common case.

## Resolving and creating rows
Lines: 41-131

resolve_listen_key builds a BindingContext with the source payload and the user, evaluates the key expression, and requires a non empty string, otherwise it returns a descriptive error. keyed_instance_missing asks the state. create_keyed_row finds the row in the entity source and creates it with only an id when it is absent. After each host call it checks self.io.suspended() and returns Fault::Suspended so the step replays, which is the kernel's way of treating a parked ask as an error value. The question mark with map_err converts a store error into KernelError::Internal.

refuse_key and refuse_key_of queue the DELIVERY_REJECTED payload for the emitter's listeners, or return a PayloadInvalid error when nobody listens.

```mermaid
flowchart LR
A[per key] --> B[resolve_listen_key]
B --> C[keyed_instance_missing]
C --> D[create_keyed_row]
```

## When a row is quiet
Lines: 133-190

non_default_fields collects non id, non null fields into a BTreeMap. keyed_row_is_quiet reads the trait definition and entity then calls row_quiet. row_quiet says a row is quiet when its trait is in the initial state, no delivery is held and no deferred ask exists for it, and its fields equal the declared defaults. emit_source_on adds the row as an instance key when keyed. is_keyed_row is true for a trait with a per listener and a row that is not the singleton.

drop_quiet_row defines a closure on_row, checks whether anything is still queued for the row in the queue or in other item slices, and drops the row only if nothing is queued and it is quiet.

## Store asks and dropping rows
Lines: 192-305

retire_store_ask ends the frame of a store ask once the kernel has read the driver's answer, rule EXEC-STORE-4. It enters the program session with a guard, collects trait instances held under the key, drops each that has no deferred asks, and remembers the key when some still wait. drop_retired_ask_row finishes the job later.

drop_keyed_row removes the row's state, frame and entity row, but keeps the entity row if another session still holds an instance of it. The comment says the host ask comes before any change to kernel state so a drop that parks replays from where it started, rule EXEC-STEP-7. It records the removed frame so the client can be told.

```mermaid
sequenceDiagram
participant K as Kernel
participant S as EntitySource
participant M as StateManager
K->>S: delete row
K->>M: remove trait instance
K->>K: remove frames
```

## Frame keys and removed rows
Lines: 307-344

row_frame_key and own_row_frame_key build the frame names, qualified by the row when keyed. trait_shared_intrinsic reads intrinsic fields for a shared entity. take_removed_rows drains the removed rows of this session with drain and partition, which splits a list in two by a predicate, and leaves the others for their owners.

## Deferred asks
Lines: 346-433

note_deferred_ask records a keyed ask the in flight step deferred, using the step site and frame, and only if no equal entry exists; it takes a sequence number from an AtomicU64 with fetch_add. pending_asks, deferred_asks_mark and pending_asks_since expose the pending asks in the order recorded, built with flat_map over the map, then sorted with sort_by_key. end_asks_of_keys removes asks by key, as cancel-call does on the host, and queues quiet checks.

## Settling and running drops
Lines: 435-557

end_keyed_ask ends an ask outside any dispatch, entering the lane and then dropping settled rows. end_asks_of_row_key and queue_quiet_checks record rows to check. row_drops_after builds the queue of drops a delivery owes, using Option into_iter chained with a mapped vector. run_row_drop runs one owed drop; settle_deferred_asks ends the asks that an event on a row answers, matching on route and key.

## How the crate uses it
Lines: 557-557

The cascade and step code in the kernel call these methods after each step. The listener manager and the cascade item type are defined elsewhere.
