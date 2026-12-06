# crates/runtime/src/kernel

This folder is the runtime kernel: the object that owns a running program. [`kernel.rs`](../kernel.rs.md) defines its data types and builds one in `assemble`. Every other file here is one more `impl RuntimeKernel` block for a single topic, such as registration, dispatch, cascades, listeners, mounts, frames, ticks, guests and sessions. It is the largest folder of orbital-core: 106 files, 89 of them directly in the folder and the rest in `dispatch_run/` and `resumable/`.

## Where it sits

`kernel/` is a folder of [`core-runtime`](../index.md). It uses the evaluator and state machine manager from `core-eval`, and the value, wire and contract types from `core-base`. Its siblings use it in turn: [`effects/`](../effects.rs.md) runs the effects a transition asks for, [`embed/`](../embed/index.md) packages the client role for hosts, [`client/`](../client/index.md) wraps the kernel for renderers, and [`host/`](../host/index.md) answers the asks it raises.

```mermaid
flowchart TD
  eval[core-eval]
  base[core-base]
  kernel[kernel]
  effects[effects]
  embed[embed]
  client[client]
  host[host]
  eval --> kernel
  base --> kernel
  kernel --> effects
  kernel --> embed
  kernel --> client
  kernel --> host
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

A program is loaded through [`registration.rs`](registration.rs.md): the schema, traits, listeners, stores, credentials and mounts. Then events arrive.

1. [`dispatch.rs`](dispatch.rs.md) processes one event on one trait: the payload checks and the composed step in which a single transition runs.
2. [`step_effects.rs`](step_effects.rs.md) runs the transition's effects, and [`cascade.rs`](cascade.rs.md) handles what follows: the trait's own emits and the listeners that hear them.
3. [`dispatch_run.rs`](dispatch_run.rs.md) is the loop that drives a dispatch from its seeds to its commit, and [`lane.rs`](lane.rs.md) is the one lane every dispatch holds while it runs.
4. When a step needs I/O, the kernel does not perform it. The `resumable/` folder stops the step with a list of asks, the host answers, and the step replays from a journal.
5. After the transition, [`repaint.rs`](repaint.rs.md) and [`view_record.rs`](view_record.rs.md) tell the client what changed.

Other files cover time (ticks, deadlines), who is looking (sessions, identity, themes, viewer scope), nested programs (guests) and delivery across deployment units (envelopes).

## Key concepts

- **`RuntimeKernel`.** The object that owns a running program. Methods live in dozens of child files.
- **`KernelConfig`.** The plain struct passed to the kernel at construction, in [`config.rs`](config.rs.md).
- **Resumable dispatch.** A dispatch that stops with `IoRequest` values when it needs I/O and resumes on the answers. The kernel never performs I/O itself.
- **`IoPort`.** The one door for every read, write, service call and secret. It serves each ask from a journal or records it as pending.
- **Lane.** The one dispatch lane. A dispatch holds it from entry to commit.
- **Frame.** The kernel's per-trait overlay of an entity, kept in the [frame table](frame_table.rs.md) with a version per slot.
- **Guest.** A program run by `program/open` as a kernel the opener keeps, with its own rows (EXEC-CONC-7).
- **Mount and tick.** A mount starts traits for a route or page. A tick is a declared timer, with a clock that decides which are due.
- **Envelope.** An emit whose listener sits in another unit leaves as an envelope (EXEC-QUEUE-9).

## How the code is organised

| Topic | Files |
|---|---|
| Root and setup | [`kernel.rs`](../kernel.rs.md), [`config.rs`](config.rs.md), [`registration.rs`](registration.rs.md), [`lazy.rs`](lazy.rs.md), [`process_result.rs`](process_result.rs.md) |
| Dispatch | [`dispatch.rs`](dispatch.rs.md), [`dispatch_run.rs`](dispatch_run.rs.md) with [`entry.rs`](dispatch_run/entry.rs.md), [`drive.rs`](dispatch_run/drive.rs.md) and [`units.rs`](dispatch_run/units.rs.md), [`dispatch_memory.rs`](dispatch_memory.rs.md), [`dispatch_scope.rs`](dispatch_scope.rs.md), [`dispatch_trace.rs`](dispatch_trace.rs.md) |
| Effects and cascades | [`step_effects.rs`](step_effects.rs.md), [`effect_bindings.rs`](effect_bindings.rs.md), [`cascade.rs`](cascade.rs.md), [`completion.rs`](completion.rs.md), [`host_effects.rs`](host_effects.rs.md), [`propositions.rs`](propositions.rs.md) |
| Resumable I/O | [`resumable/mod.rs`](resumable/mod.rs.md), [`io_port.rs`](resumable/io_port.rs.md), [`ledger.rs`](resumable/ledger.rs.md), [`asks.rs`](resumable/asks.rs.md), [`continuation.rs`](resumable/continuation.rs.md), [`hosts.rs`](resumable/hosts.rs.md), [`answer.rs`](resumable/answer.rs.md), [`step_replay.rs`](step_replay.rs.md) |
| Listeners and delivery | [`listener.rs`](listener.rs.md), [`envelope.rs`](envelope.rs.md), [`inbound.rs`](inbound.rs.md), [`owners.rs`](owners.rs.md), [`trait_owners.rs`](trait_owners.rs.md) |
| Client side | [`client_leg.rs`](client_leg.rs.md), [`server_leg.rs`](server_leg.rs.md), [`view_record.rs`](view_record.rs.md), [`browser_reads.rs`](browser_reads.rs.md), [`framed_answer.rs`](framed_answer.rs.md) |
| Frames and rows | [`frames.rs`](frames.rs.md), [`frame_table.rs`](frame_table.rs.md), [`keyed_rows.rs`](keyed_rows.rs.md), [`row_intake.rs`](row_intake.rs.md), [`relations.rs`](relations.rs.md), [`source_handler.rs`](source_handler.rs.md) |
| Mounts, pages and ticks | [`mount_ledger.rs`](mount_ledger.rs.md), [`mount_barrier.rs`](mount_barrier.rs.md), [`mounted_tree.rs`](mounted_tree.rs.md), [`page_circuit.rs`](page_circuit.rs.md), [`ticks.rs`](ticks.rs.md), [`tick_clock.rs`](tick_clock.rs.md), [`deadlines.rs`](deadlines.rs.md) |
| Guests | [`guests.rs`](guests.rs.md), [`guest_hosting.rs`](guest_hosting.rs.md), [`guest_controls.rs`](guest_controls.rs.md), [`reply_wait.rs`](reply_wait.rs.md) |
| Sessions and viewer | [`session_life.rs`](session_life.rs.md), [`identity_session.rs`](identity_session.rs.md), [`theme_session.rs`](theme_session.rs.md), [`viewer_scope.rs`](viewer_scope.rs.md) |
| Substrate operators | [`mem_table.rs`](mem_table.rs.md), [`gpu_call.rs`](gpu_call.rs.md), [`ffi_call.rs`](ffi_call.rs.md), [`tls_sockets.rs`](tls_sockets.rs.md), [`audio_decode.rs`](audio_decode.rs.md), [`kernel_introspect.rs`](kernel_introspect.rs.md), [`agent_ports.rs`](agent_ports.rs.md) |
| Queries | [`program_queries.rs`](program_queries.rs.md), [`contract_query.rs`](contract_query.rs.md), [`payload_validation.rs`](payload_validation.rs.md) |
| Tests | 20 `*_tests.rs` files directly in the folder, for example [`circuit_step_tests.rs`](circuit_step_tests.rs.md), [`cost_tests.rs`](cost_tests.rs.md) and [`mount_lifecycle_tests.rs`](mount_lifecycle_tests.rs.md) |

## Reading order

1. [`kernel.rs`](../kernel.rs.md), for the data types and `assemble`.
2. [`registration.rs`](registration.rs.md), to see a program loaded.
3. [`dispatch.rs`](dispatch.rs.md), then [`cascade.rs`](cascade.rs.md), to follow one event through one transition and its aftermath.
4. [`dispatch_run.rs`](dispatch_run.rs.md) and [`lane.rs`](lane.rs.md), for the loop and the lane.
5. [`resumable/mod.rs`](resumable/mod.rs.md), then [`resumable/io_port.rs`](resumable/io_port.rs.md), for how I/O is asked and replayed.
6. [`repaint.rs`](repaint.rs.md) and [`view_record.rs`](view_record.rs.md), for what a client is told.
7. [`guests.rs`](guests.rs.md), once the single-program flow is clear.

## For contributors

**Rules live in the execution semantics.** Many files cite an `EXEC-*` rule from `docs/Almadar_Execution_Semantics.md`, such as EXEC-CONC-7 for guests, EXEC-QUEUE-9 for envelopes and EXEC-DIST-16b for framed answers. Read and cite the rule before you change dispatch order, delivery, frames or mounting. A host that differs from the spec has a defect: reproduce it as a twin test on both hosts and fix the one that drifted.

**The kernel performs no I/O.** Reads, writes, service calls and secrets go through the `IoPort`. Do not reach a file, a socket or the clock directly. Keep a new ask replayable from the journal.

**Add a topic as a new impl block.** A new kernel capability is a new child file with an `impl RuntimeKernel` block, declared in [`kernel.rs`](../kernel.rs.md). Do not grow an existing file with an unrelated topic.

**Tests sit beside the code.** Files such as [`circuit_step_tests.rs`](circuit_step_tests.rs.md), [`client_dispatch_tests.rs`](client_dispatch_tests.rs.md) and the `resumable/*_tests.rs` files cover this folder. New tests go in an existing target. Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name, one crate per command.
