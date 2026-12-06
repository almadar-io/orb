## What this file is for
Lines: 1-22
This file defines IoPort, the one door the kernel's I/O goes through. Every read, write, service call and secret the kernel wants passes through it. In a resumable step the port serves each ask from a recorded journal, or records it as a pending request for the host. That is how a step can stop at its I/O and be replayed later with the same answers. The file is in the resumable folder of the kernel module and uses super::* for IoRequest, IoAnswer, Exchange and the other types defined in sibling files.

DeferredCall holds an operator name and its arguments for an ask the host answered ServiceDeferred. DirectOs is a trait with Send and Sync bounds and one method, ask, that answers an os ask made when no journal is in flight, as a client-role kernel does. It returns Option<IoAnswer>, where None means no host answers it. SEEDED_DRAWS is a constant array of three operator names that draw from a seeded stream.

## The IoPort struct
Lines: 23-86
IoPort has many fields, each pub(super), so the whole resumable module can reach them. The core ones are the entity source, optional service and substrate handlers held as Arc<dyn Trait>, a ledger Mutex<Option<StepLedger>> that exists only while a step runs, and a gate Mutex<()> that lets steps from different threads take turns. Other fields hold the current call site, the last call verdict, a deferred call and a substrate key.

Many tables are Arc<RwLock<HashMap<...>>>: query and write capabilities, index failures, runtime types, store driver bindings, collections and index paths. Arc makes them shareable between ports, and RwLock allows many readers. entropy is an Arc<dyn Fn() -> Result<[u8; 32], String> + Send + Sync>, a replaceable function that draws fresh bytes. CallScope names the session, trait and frame of the step in flight, used to scope keyed asks.

Installed holds a reference to the port and a MutexGuard, and its Drop clears the ledger. This is the RAII idiom: when the guard is dropped the step is over, even on an early return.

```mermaid
classDiagram
IoPort --> StepLedger : ledger
IoPort --> CallScope : call_scope
IoPort --> DirectOs : direct_os
IoPort --> Installed : gate
```

## Building ports
Lines: 88-189
new builds a port with default tables, using Arc::default() for each shared table. owner_port builds the port of an owner kernel (EXEC-CONC-10): the step state is its own, but every table is the parent's through Arc::clone, so all owners read and write the same rows, which the comment compares to Erlang processes sharing ETS tables. Builder methods such as with_call_scope, with_clock, with_runtime_rows and the test-only with_entropy take self by value and return it.

host_key turns a program key into a host key with host_call_key, reading the session of the current thread from a map and the trait and frame of the step, and without a scope returns the key unchanged. seed_draws seeds a ChaCha20 random number generator from 32 bytes, so a guest's draws are deterministic.

## Sealed operators
Lines: 191-248
sealed runs a sealed operator whose output is journaled but whose entropy is not. It builds a Sealed request and, under the ledger lock, checks whether the current thread is running a step. If a diverged state exists it returns that error. It finds the first unclaimed journal entry; if the entry's request equals this one and is a Sealed answer, it claims it and returns the recorded output without running the compute closure, so a replay never draws entropy again. If the request differs, it records a Diverged error and returns it. If the step is blocked it returns AWAITING_HOST.

Otherwise it takes entropy from the seeded stream for the three draw operators when a stream exists, or fresh entropy from the configured function, runs the compute closure, which is a &mut dyn FnMut, and records the output. match on a tuple of a bool and an Option is used to combine two conditions.

## Store bindings and minted ids
Lines: 250-352
store_seed and store_ensure build StoreAsk values that write declared instances or ask a driver to ensure indexes. set_index_failure records or clears a failure message with a match that inserts or removes. next_store_key formats a key from an atomic counter with fetch_add and Relaxed ordering, since uniqueness matters but not order against other memory. bind_store, store_off_path, index_paths_of and collection_of are small table helpers.

with_minted_id gives a create on a store-bound entity a UUID when the row names no id. It returns a Cow, a clone-on-write value that borrows when no change is needed and owns when a new row is built, which avoids copying in the common case. The UUID is drawn from the host's journaled randomness, so ids stay unique across restarts and a replay reuses the id its journaled create carried, which journaled_mint finds by comparing the other fields with a slice pattern. A destructuring of the single-op batch uses let else.

## Routing writes and local entities
Lines: 354-444
is_store_driver, store_bound and store_driver_for answer which driver handles a request; for a batch of writes, a driver answers only when every op is bound to the same one. The code uses a peekable-like pattern with next, a double question mark on an Option<Option>, and all. bound_single_write issues one conditional op for a single delete or update so a missing row fails on every store (EXEC-STEP-8); it matches the Asked enum from ask into outcomes. with_runtime_rows, claim_runtime, local, source_for and local_entity decide when the kernel serves runtime entities from its own memory, with a lifetime parameter 'r tying the returned entity name to the request.

## Capabilities, state accessors and run_step
Lines: 446-583
with_clock, set_query_capabilities, set_write_capabilities and query_capabilities_of manage tables. notice logs one warning per kind, entity and reason by inserting a combined string into a HashSet and checking the returned bool. direct says whether I/O goes straight to the host because no step is in flight on this thread. set_call_site, set_substrate_call, substrate_site, take_call_verdict and take_deferred_call manage per-step state; take on an Option moves the value out and leaves None. suspended, claimed_prefix, withheld_error and awaiting_host report the step's state.

run_step takes a journal and a closure and returns the closure's result with a StepEnd, a generic function over the result type R. It takes the gate, installs a fresh StepLedger, runs the step, takes the ledger and drops the guard. If the step finished cleanly the end keeps the reads it made, otherwise it keeps the reads at the start, so a suspended step's work is rolled back.

```mermaid
sequenceDiagram
participant K as Kernel
participant P as IoPort
participant H as Host
K->>P: run_step with journal
P->>P: ask served or recorded
P->>K: result and StepEnd
K->>H: pending requests
```

## Reads and the ask method
Lines: 645-814
read_before, remember_read and forget_reads manage the dispatch's read cache: a row already read need not be asked for again until the kernel writes that entity, using Arc::make_mut to copy the cache only when it is shared.

ask is the heart. It returns an Asked enum of Answer, Direct or Withheld. With no step on this thread it goes direct. Otherwise it builds the request, answers an index failure, rejects a call-service key used twice in one step, and looks for a matching unclaimed journal entry, by key for keyed calls. If the request is for a store-bound entity and no answer exists, it records a store ask and blocks. If a recorded answer matches it is claimed; if it does not, the step is marked Diverged. With no record, a kernel-owned runtime entity is answered from memory and journaled, a keyed call is added to the pending list and answered ServiceDeferred so the step can continue, and any other ask becomes the step's one pending request while later asks are withheld. index_failure_answer and direct_ask handle the rest, and withdraw_pending_call removes a pending keyed call so a cancel asks nothing.

## UUID helper and how the crate uses this file
Lines: 817-826
uuid_v4 turns exactly 16 random bytes into a UUID string. try_into converts the slice to a fixed array and errors on the wrong length; two bit operations set the version and variant bits; the hex string is cut into five parts with range slicing. The kernel's reads, writes, service calls and os asks, defined in other files, go through IoPort, and answer.rs and hosts.rs supply the host side of what it records.
