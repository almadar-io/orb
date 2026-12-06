# crates/base/src/contract

This folder holds contracts that both the checkers and the running kernel must agree on. Each file states one rule as code: where an effect runs, what an emit puts on the bus, who hears which event, how a payload is checked. Because the rule lives once here, a program that passes validation behaves the way the validator said it would.

## Where it sits

`contract/` is a folder of [`core-base`](../index.md), next to `program/`, `wire/`, `lang/` and `host/`. It reads schema types and values from `program/` and the language data readers from `lang/`. The validator in `orbital-compiler`, the lowerer in `orbital-lolo`, the kernel in `core-runtime` and the shells all use it.

```mermaid
flowchart TD
  program[program]
  lang[lang]
  contract[contract]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  runtime[core-runtime]
  program --> contract
  lang --> contract
  contract --> lolo
  contract --> compiler
  contract --> runtime
```

Arrows point from a folder to the code that uses it. Several lessons say the same thing: `orbital-lolo` and `orbital-compiler` are siblings, so a check they both need is written here, in the crate they share. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

Most files answer one question about a program.

1. Where does an effect run? [`runs_on.rs`](runs_on.rs.md) gives client, server or either, and [`dispatch_mode.rs`](dispatch_mode.rs.md) says whether a trait waits for the server.
2. What does an effect touch? [`effect_row.rs`](effect_row.rs.md) types a trait's effect surface, and [`persist_batch.rs`](persist_batch.rs.md) reads which entities a batch write names.
3. Who hears an event? [`listen_match.rs`](listen_match.rs.md) holds the one source-identity rule, and [`event_wires.rs`](event_wires.rs.md) uses it to compute the wire table.
4. What may come in from outside? [`external_inputs.rs`](external_inputs.rs.md), [`inbound.rs`](inbound.rs.md) and [`payload_check.rs`](payload_check.rs.md).
5. Who is the user, and who owns a row? [`viewer.rs`](viewer.rs.md), [`identity.rs`](identity.rs.md) and [`policy.rs`](policy.rs.md).

The `events/` sub-folder is the event bus, and `expects/` derives what an orbital needs from the program it sits in.

## Key concepts

- **Effect row.** The effect surface of a trait as a type. It is inferred, never authored, and lets a composing trait see which renders and ticks it would inherit.
- **Dispatch mode.** `PersistedAwaited`, `HybridClientOnly` or `RuntimeOptimistic`, read only from the trait's declared mode.
- **Event wire.** One row of the table saying which trait hears which emit.
- **External input.** An event a client outside the program, such as an API caller or an agent, may send to a trait.
- **Sealed type.** A record only a kernel operator can make, such as `Verified` or the GPU handles.
- **Viewer.** The typed record behind the `@user` binding.
- **Expectations.** Consumer-side requirement declarations computed from the whole program, never authored.
- **Sandbox manifest.** The per-unit list of grants, network egress and credentials, plus the exact bytes a signature covers.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`events/`](events/mod.rs.md) | The pub/sub bus: [`types.rs`](events/types.rs.md), the synchronous [`bus.rs`](events/bus.rs.md) and the Tokio-based [`async_bus.rs`](events/async_bus.rs.md). |
| [`expects/`](expects/mod.rs.md) | [`derive.rs`](expects/derive.rs.md) computes expectations. [`walk.rs`](expects/walk.rs.md), [`imports.rs`](expects/imports.rs.md) and [`merge.rs`](expects/merge.rs.md) support it. |
| [`emit_contract.rs`](emit_contract.rs.md) | What an effect puts on the bus when its emit success or failure fires. |
| [`payload_check.rs`](payload_check.rs.md) | Turns a declared payload into a JSON Schema and checks a value against it. |
| [`service_params.rs`](service_params.rs.md) | Checks a call-service request against its service contract. |
| [`validation_report.rs`](validation_report.rs.md) | The JSON report `orb validate --json` prints. |
| [`sealed.rs`](sealed.rs.md), [`viewer.rs`](viewer.rs.md), [`identity.rs`](identity.rs.md) | Sealed types, the viewer and kind-prefixed node ids. |
| [`sandbox_manifest.rs`](sandbox_manifest.rs.md), [`credential_admin.rs`](credential_admin.rs.md) | Sandbox manifests and the credential store operator names. |
| [`entity_vocabulary.rs`](entity_vocabulary.rs.md) | Readers for the identity entity, shared with the compiler. |

## Reading order

1. [`runs_on.rs`](runs_on.rs.md), a short file that shows the style of a contract.
2. [`listen_match.rs`](listen_match.rs.md), one function that decides delivery.
3. [`event_wires.rs`](event_wires.rs.md), which builds on it.
4. [`emit_contract.rs`](emit_contract.rs.md), for what an emit carries.
5. [`expects/mod.rs`](expects/mod.rs.md), then [`derive.rs`](expects/derive.rs.md), for derived requirements.
6. [`events/mod.rs`](events/mod.rs.md), for the event bus.

## For contributors

**Put a shared check here.** If both `orbital-lolo` and `orbital-compiler` need a rule, write it in this folder and let both call it. [`entity_vocabulary.rs`](entity_vocabulary.rs.md) was moved here from the compiler for that reason.

**Keep the registry and the table in step.** A test in the compiler crate fails the build when [`runs_on.rs`](runs_on.rs.md) and the canonical operator JSON disagree. Effect names stay owned by `is_known_effect_name`.

**Mirror TypeScript.** [`external_inputs.rs`](external_inputs.rs.md), [`identity.rs`](identity.rs.md) and [`inbound.rs`](inbound.rs.md) each mirror a file in `@almadar/core`. Keep the wire form identical.

**Hosts carry, they do not decide.** [`payload_check.rs`](payload_check.rs.md) and [`credential_admin.rs`](credential_admin.rs.md) say the meaning of a payload or a credential policy belongs to the kernel or to a std program, and a host only asks. New policy does not go in a host.

**Tests.** Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
