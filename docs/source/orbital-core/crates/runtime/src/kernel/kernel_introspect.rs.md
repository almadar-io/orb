## What this file is for
Lines: 1-82

This file is the kernel's view of its own step, rules EXEC-METAL-5 and 6. It holds the pending worklist, the step's frame and stamp that a pure kernel/star read answers, and the kernel/queue-front and queue-back directives a step stages and the cascade applies after it. It also implements the kernel/step and kernel/commit calls that run one isolated step of a guest.

WorklistEntry holds event, trait and orbital. Position records where the running step stands, recorded only while a loaded program declares a kernel grant; its worklist is an Arc of a Vec, so copying a position shares the list. StepKernel is the reader: an AtomicBool for enabled, a position behind RwLock, an Arc of IoPort, shared grants, a Weak pointer to the guests map, and a OnceLock holding a Weak pointer to the owning kernel. A weak pointer does not keep its target alive, which avoids a reference cycle between the kernel and its reader, and OnceLock allows setting a value once after construction. A manual Debug implementation uses finish_non_exhaustive. read_need, record and count are small helpers; count saturates on conversion.

```mermaid
flowchart LR
A[StepKernel] --> B[Position]
A --> C[IoPort]
A --> D[Grants]
A --> E[Guests]
B --> F[WorklistEntry]
```

## The introspection trait
Lines: 84-135

StepKernel implements KernelIntrospect, a trait defined in the evaluator crate. may_read requires that it is enabled and that the grants allow reads; worklist, frame and stamp return objects built with record. may_apply checks a grant for an operator. step wraps stepped and turns a failure into a refused answer with unwrap_or_else, so a refusal is data and not an error.

## Running a step
Lines: 137-296

commit calls stepped with committing true. stepped is a long request parser. It checks the grant, then reads the guest handle, which may be the word self for the kernel itself. For self it upgrades the weak owner and wraps it in SelfHost; for another guest it looks the session up in the guests map. It then validates each request field with match statements over Option shapes such as None or Some Null: delivery position, leg, run, commit, trait, from, tick, event, entry, mount, emitter, entityId and now. Each refusal is a formatted message naming the op. It packages the values in an IsolatedStep and defines a closure run that moves its captures with move. If a hosted guest has a leg, the closure is handed to the host's in_leg or in_leg_run in a Box of FnOnce; otherwise it runs directly.

```mermaid
sequenceDiagram
participant L as Lolo kernel
participant S as StepKernel
participant G as Guest kernel
L->>S: kernel step request
S->>S: validate grant and fields
S->>G: step_isolated
G->>S: answer record
S->>L: step answer
```

## SelfHost and the request type
Lines: 298-379

SelfHost holds a Weak pointer to the kernel and implements the GuestHost trait for a kernel stepping itself. Most methods refuse, returning a message such as it mounts nothing; only step does work by calling step_self_run. kernel uses expect, because a step of self runs while its kernel lives.

IsolatedStep is a struct with lifetime parameter a holding borrowed strings and the options of one request: contained, host, embedded traits, delivery, entry, mount, tick, leg, commit, emitter, trait name, entity id, from state, event, payload, entity and now. Each field has a doc comment.

## Finding asks
Lines: 381-411

STEP_EFFECTS lists seven effect names a step may run as data. asks_in walks an expression tree with a match on SExpression, a recursive enum. For each array whose head names an operator that has side effects or a host and is not a step effect, it records the name once. A guest with no host cannot ask; a transition that holds an ask is refused before anything runs.

## step_isolated
Lines: 413-647

step_isolated runs one event on a guest with no cascade, then restores the trait and drops its renders, so the guest holds nothing a step left. It looks up the trait, optionally replaces the payload with the route mount announcement, and for a delivery through a listen it resolves the listen's guard, per key and payload mapping, with several early returns that build answers such as key_required, not_delivered and rejected.

It collects asks from the matching transitions and ticks; if any exist and there is no host it answers with refused io and the list of asks. Otherwise it takes the lane, snapshots the trait, computes the row before the step, restores it to the requested state when not committing, runs the step either through the host or through process_tick_in_dispatch or process_event_in_dispatch, restores the snapshot, and builds the answer with step_answer, adding rendered paints, navigations, queue directives and a quiet flag. The pairs pattern if let with a tuple of an Option and a mutable Value shows combined destructuring.

## Answer builders
Lines: 650-776

rejected, refused_step, key_required and not_delivered each build the same record of fixed fields with different values. step_answer builds the full answer from a ProcessEventResult with filter, filter_map and map. moved reorders a queue with partition, which splits a VecDeque into the matching items and the rest, then chains them in the wanted order.

## Kernel methods for the worklist
Lines: 778-897

kernel_introspect returns the reader. note_kernel_grants enables it when any schema or orbital declares a kernel grant. note_step copies the pending worklist only when the orbital's grants allow reads. note_frame records the frame. settle_kernel_step clears staged directives and the worklist. kernel_os answers the queue-front, queue-back and commit operations; queue directives are staged after a grant check. apply_queue_directives, take_queue_directives and reorder_queue apply the staged moves to the cascade queue.

## How the crate uses it
Lines: 897-897

The cascade calls note_step, note_frame, settle_kernel_step and apply_queue_directives around each step, while the host effect runner routes kernel operations to kernel_os. The guests file provides GuestSession and the paint helpers used here.
