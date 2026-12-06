# crates/runtime/src/embed

This folder is the one embedding of the kernel that every host drives. The C ABI and JNI in `orbital-ffi`, the WASM package and the Rust renderers all use it. A host marshals arguments in and the wire types out. Every decision, such as leg routing, merged responses, the tick clock and the dispatch order, stays in the kernel.

## Where it sits

`embed/` is a folder of [`core-runtime`](../index.md). It wraps the `RuntimeKernel` from [`kernel/`](../kernel/index.md) and uses the effect types from [`effects/`](../effects.rs.md). The hosts and shells that carry the kernel use it. The [`client/`](../client/index.md) folder is the renderer-side counterpart for native renderers.

```mermaid
flowchart TD
  kernel[kernel]
  effects[effects]
  embed[embed]
  wire[wire]
  hosts[FFI · WASM · renderers]
  kernel --> embed
  effects --> embed
  embed --> wire
  wire --> hosts
  embed --> hosts
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

Two roles are embedded here.

The client role, in [`../embed.rs`](../embed.rs.md) and its helpers, never waits on its host. When a dispatch owes the host work, it opens a flight in the order the kernel ran it, and answers fold back in flight order whatever order the posts resolve in. [`fold_order.rs`](fold_order.rs.md) and [`ticket_queue.rs`](ticket_queue.rs.md) hold that order. GPU asks are parked in [`client_gpu.rs`](client_gpu.rs.md) and answered one at a time.

The server role, in [`server.rs`](server.rs.md), wraps a server-environment kernel so that every read, write, service call and substrate operator becomes an await the host answers. A host that cannot block on a promise starts a dispatch, answers the requests it is handed, in any order and all at once, and the kernel resumes.

Other files give hosts a text-only surface. [`eval_wire.rs`](eval_wire.rs.md) exposes expression evaluation as a host operation, so a host never carries a second evaluator. [`memory.rs`](memory.rs.md) is a string-in, string-out facade over the in-memory entity cache. [`tick_relay.rs`](tick_relay.rs.md) coalesces tick-stamped dispatches sent to other clients.

## Key concepts

- **Flight.** An open dispatch that owes the host a leg, folded back in the order the kernel ran it (EXEC-CONC-8).
- **Ticket queue.** The one arrival-order queue behind the kernel's lane. The kernel, not the host, picks what runs next.
- **Wire.** The JSON shapes every host receives. Field names are the hosts' contract, pinned by golden fixtures.
- **Eval wire.** The wire form of a binding context, so a host renders with the kernel's semantics.
- **Tick relay.** Keeps only the newest item per origin client, orbital and event between flushes, with a default interval of 50 ms.
- **Memory store API.** A JSON-text facade for hosts that can only pass text.
- **Serde index.** A record of what the wire types' serde derives accept, read from the Rust source with `syn`.
- **Native export.** Swift and Kotlin mirrors of the wire, generated like the TypeScript one.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`../embed.rs`](../embed.rs.md) | The module root, with the public re-exports. |
| [`server.rs`](server.rs.md) | The server-role embedding. |
| [`fold_order.rs`](fold_order.rs.md), [`ticket_queue.rs`](ticket_queue.rs.md), [`tick_relay.rs`](tick_relay.rs.md), [`client_gpu.rs`](client_gpu.rs.md) | Client-role ordering, relay and GPU parking. |
| [`eval_wire.rs`](eval_wire.rs.md), [`memory.rs`](memory.rs.md) | Text-only host surfaces. |
| [`wire.rs`](wire.rs.md) and `wire/` | The wire data types, with [`io_wire.rs`](wire/io_wire.rs.md) and [`io_convert.rs`](wire/io_convert.rs.md) for I/O asks and answers. |
| [`wire/ts_export.rs`](wire/ts_export.rs.md) | Generates `kernel-wire.ts`. [`native_export.rs`](wire/ts_export/native_export.rs.md) generates Swift and Kotlin. |
| [`wire/serde_index.rs`](wire/serde_index.rs.md) | Reads serde facts from the wire source. |
| Wire tests | [`call_site_tests.rs`](wire/call_site_tests.rs.md) and [`tab_wire_tests.rs`](wire/tab_wire_tests.rs.md). |

## Reading order

1. [`../embed.rs`](../embed.rs.md), for the module list.
2. [`wire.rs`](wire.rs.md), then [`wire/io_wire.rs`](wire/io_wire.rs.md), for what crosses the boundary.
3. [`server.rs`](server.rs.md), for the start-answer-resume loop.
4. [`ticket_queue.rs`](ticket_queue.rs.md) and [`fold_order.rs`](fold_order.rs.md), for ordering.
5. [`eval_wire.rs`](eval_wire.rs.md), for evaluation as a host operation.
6. [`wire/ts_export.rs`](wire/ts_export.rs.md), for how other languages get the types.

## For contributors

**A host marshals, it does not decide.** Do not put leg routing, ordering or merging in a host. The embed layer owns them for every host at once.

**Wire names are a contract.** The field names in [`wire.rs`](wire.rs.md) are pinned by golden fixtures under tests. A rename changes the contract for the C ABI, JNI and WASM hosts together.

**Generated mirrors.** `kernel-wire.ts` and the Swift and Kotlin models are generated from the Rust wire types by [`wire/ts_export.rs`](wire/ts_export.rs.md) and [`native_export.rs`](wire/ts_export/native_export.rs.md). Do not edit the generated output. Change the Rust type, and add to the export file only what `ts-rs` cannot derive.

**Tests.** Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name. Wire tests live under `wire/`.
