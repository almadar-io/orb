# crates/base/src/wire

This folder holds the shapes that cross the boundary between the kernel and a host. Messages, effects, envelopes, row queries, browser-tab calls and the codecs that encode them are all declared here, once, so every host and every client reads and writes the same bytes.

## Where it sits

`wire/` is a folder of [`core-base`](../index.md). It builds on the `Value` and schema types of [`program/`](../program/index.md) and on `host/` for `OsOp`. The kernel and the embedding in `core-runtime` produce and consume these types, and the shells and the TypeScript side read them. [`wire_ts_export.rs`](wire_ts_export.rs.md) writes TypeScript for the types that cannot derive it.

```mermaid
flowchart TD
  program[program]
  host[host]
  wire[wire]
  runtime[core-runtime]
  shells[shells and hosts]
  program --> wire
  host --> wire
  wire --> runtime
  wire --> shells
```

Arrows point from a folder to the code that uses it. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

When the kernel needs something from outside, or tells a client what to paint, it uses a wire type.

1. A transition produces a list of [`Effect`](effect_types/effect.rs.md) values, parsed from S-expressions by [`parse.rs`](effect_types/parse.rs.md). Each host decides how to run them. What happened is reported in the types of [`result.rs`](effect_types/result.rs.md).
2. A client receives only four kinds of effect: `render-ui`, `navigate`, `navigate-back` and `host-ask` ([`client_effect.rs`](client_effect.rs.md)).
3. An emit aimed at a trait in another deployment unit becomes an [`Envelope`](envelope.rs.md).
4. Big values that only the host holds travel as [blobs](blobs.rs.md), and values already sent travel as [held values](held_values.rs.md) by reference.
5. Queries to a store, browser-tab calls and http calls each have their own typed shapes.

## Key concepts

- **Effect.** The IR of a side effect, executed by every host, in [`effect_types/`](effect_types/mod.rs.md).
- **Client effect.** The four-kind grammar a client receives, mirroring `ClientEffectTuple` in `@almadar/core`.
- **Envelope.** The cross-instance message built when an emit targets a trait in another unit. The kernel builds it and judges inbound ones. Transport belongs to the host.
- **Blob.** A value whose bytes only the host holds, sent as a `$blob` key with the bytes following the JSON head (EXEC-DIST-16b).
- **Held value.** A big list or record the browser kernel has already handed over, named by reference (EXEC-DIST-16).
- **Row set.** The row query language pushed down to stores: predicates, ordering, windows and vector similarity.
- **Host ask.** The text a guest's client host ask travels in (EXEC-ENDPOINT-3a).
- **Tab call.** A browser tab operation, `TabOp`, with its raw asks, `TabAsk` and `TabCommand`, and its failure, `TabFailure`.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`effect_types/`](effect_types/mod.rs.md) | [`effect.rs`](effect_types/effect.rs.md), [`parse.rs`](effect_types/parse.rs.md), [`result.rs`](effect_types/result.rs.md). |
| [`client_effect.rs`](client_effect.rs.md), [`bus_event.rs`](bus_event.rs.md) | What a client receives and the events on the bus. |
| [`envelope.rs`](envelope.rs.md), [`host_ask.rs`](host_ask.rs.md) | Cross-unit messages and guest host asks. |
| [`blobs.rs`](blobs.rs.md), [`held_values.rs`](held_values.rs.md) | Sending large values by reference. |
| [`row_set.rs`](row_set.rs.md) | Row queries, the single predicate evaluator and nearest-neighbour selection. |
| [`tab.rs`](tab.rs.md), [`tab_call.rs`](tab_call.rs.md) | The browser tab effect family and its one parser. |
| [`http_wire.rs`](http_wire.rs.md) | Wire types and checks for the http operator. |
| [`codec.rs`](codec.rs.md), [`js_readable.rs`](js_readable.rs.md) | Percent, base64, hash, HMAC and compression codecs, and JSON a JavaScript reader reads exactly. |
| [`wire_ts_export.rs`](wire_ts_export.rs.md) | Hand-written TypeScript for types `ts_rs` cannot derive. |

## Reading order

1. [`effect_types/mod.rs`](effect_types/mod.rs.md), then [`effect.rs`](effect_types/effect.rs.md), for the effect type.
2. [`client_effect.rs`](client_effect.rs.md), for what a client gets.
3. [`envelope.rs`](envelope.rs.md), for crossing between deployment units.
4. [`row_set.rs`](row_set.rs.md), for the one implementation of predicates.
5. [`blobs.rs`](blobs.rs.md) and [`held_values.rs`](held_values.rs.md), for keeping messages small.
6. [`tab_call.rs`](tab_call.rs.md), for a worked example of one parser serving run time and check time.

## For contributors

**One implementation.** [`row_set.rs`](row_set.rs.md) holds the only predicate evaluator, so the kernel and every in-process store behave the same. [`codec.rs`](codec.rs.md) is the only place for codecs. The http request builder and the std operators read from it. Do not add a second copy.

**One parser for run time and check time.** [`tab_call.rs`](tab_call.rs.md) is read by the kernel and by `orb validate`. Keep every key closed and every value typed.

**Integers and JavaScript.** [`js_readable.rs`](js_readable.rs.md) refuses an integer beyond 2 to the 53rd power and says where it is, since `JSON.parse` would round it (EXEC-EVAL-11).

**Mirror TypeScript.** Wire types mirror files in `@almadar/core` such as `bus.ts`. When a type cannot derive `ts_rs`, write its TypeScript in [`wire_ts_export.rs`](wire_ts_export.rs.md) by hand.

**Tests.** [`effect_types/tests.rs`](effect_types/tests.rs.md) covers effects. Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
