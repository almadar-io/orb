# orbital-core

orbital-core is the kernel of Orbital. It decides what an Orbital program means and how it runs. Every other crate either reads a program in the shapes core defines, or runs a program through the kernel core provides. If you want to understand how an `.orb` program comes to life, this is where to start.

## Where it sits

Core is the most upstream crate. It depends on no other Orbital crate, and almost every other crate depends on it.

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  hosts[wasm · ffi · router]
  shells[shells: typescript · rust · android · ios · os]
  cli[orbital-cli]
  core --> canvas
  core --> lolo
  core --> compiler
  core --> hosts
  core --> shells
  lolo --> cli
  compiler --> cli
  shells --> cli
```

The arrows point from a crate to the crates that use it. A change in core ripples down to all of them, which is why the language's rules live here exactly once. `orbital-lolo` and `orbital-compiler` are siblings that never depend on each other, so a check they both need is written in core. The shells never depend on the compiler: they read language data through core.

## What it does, in plain terms

An Orbital program is a set of orbitals. Each orbital is an entity (the data), traits (state machines over that data) and pages (what the user sees). Running a program is a closed loop: an event arrives, a guard decides whether a transition may fire, the transition runs its effects, the effects change data or the UI, and the UI produces the next event.

Core owns every step of that loop:

- the shape of a program (the IR, values and types),
- the evaluator that computes guards and expressions,
- the state machines that fire transitions,
- the kernel that dispatches events, runs effects and wires orbitals together,
- the ports a host must answer (files, network, GPU, storage) and the wire types it answers in.

A host, such as a browser, a phone or a server, embeds the kernel and answers its questions with raw input and output. The host never decides anything about the program itself.

## Key concepts

- **Orbital.** Entity plus traits plus pages. The unit of a program.
- **IR (`.orb`).** The JSON form of a program that core reads. `.lolo` is the human surface and lowers into it without loss. The types live in `program/`.
- **Value.** The one runtime value type every operator takes and returns.
- **S-expression and operator.** Guards and computed values are nested lists such as `["+", 1, 2]`. The evaluator looks up the head in the installed operator table.
- **Trait and transition.** A trait is a state machine. A transition moves it from one state to another on an event, guarded by an expression, and runs effects.
- **Effect.** What a transition asks for: persist a row, fetch, emit an event, render UI, call a service.
- **RuntimeKernel.** The object that owns a running program: registration, dispatch, cascades, listeners, mounts and stores.
- **Host port and ask.** When the kernel needs the outside world, it asks. The host answers with raw I/O over typed wire messages.
- **Embed.** The client-role kernel packaged for hosts. The C ABI, the WASM package and the Rust renderers all drive this one embedding.
- **Language data.** Operators, patterns and behaviors are not compiled in. Core reads them from installed packages at runtime.

## How the code is organised

Core is a small workspace of four crates behind one facade. The facade, `src/lib.rs`, only re-exports, so downstream code writes `orbital_core::...` no matter which layer holds the item.

```mermaid
flowchart LR
  std[core-std<br/>no_std shim]
  base[core-base<br/>types · IR · wire]
  eval[core-eval<br/>evaluator · lowering]
  runtime[core-runtime<br/>kernel · effects · hosts]
  facade[orbital-core<br/>facade]
  std --> base --> eval --> runtime --> facade
```

Each layer can build without the standard library, for bare-metal hosts such as the seL4 shell. `core-std` is the shim that makes `std::` paths resolve to `core` and `alloc` in that case. Inside each crate, folders are organisational only: every module is declared with a `#[path]` attribute, so public paths stay flat (`orbital_core_base::value`, not `orbital_core_base::program::value`).

### core-base: what a program is

[`crates/base/src/lib.rs`](crates/base/src/lib.rs.md) is the root. About 300 files, grouped by folder:

| Folder | What it holds |
|---|---|
| [`program/`](crates/base/src/program/ir/mod.rs.md) | The IR (`ir/`), schema, values, type compatibility, signatures. The largest folder (~40k lines). |
| `lang/` | Language data readers: the operator and pattern registries, behavior packages, i18n packs, protocols. |
| `contract/` | Contracts shared by kernel and tools: event bus, emit contracts, effect rows, policies, expectations, identity. |
| `wire/` | Wire types hosts send and receive: envelopes, host asks, client effects, row sets, codecs. |
| `host/` | Port declarations: OS grants, GPU, drawables, agent ports, cost. |
| `backend/` | The shell protocol and code-generation interfaces that shells implement. |
| `security/`, `util/` | Secrets, JWT algorithms, logging, time, collections, errors. |

### core-eval: computing values and firing transitions

[`crates/eval/src/lib.rs`](crates/eval/src/lib.rs.md) calls itself "the one evaluator and the one lowering".

| Folder | What it holds |
|---|---|
| [`evaluator/`](crates/eval/src/evaluator.rs.md) | The S-expression evaluator, binding contexts and the operator families (math, array, string, time, json, color, geo and more), one file per family under `operators/`. |
| [`state_machine/`](crates/eval/src/state_machine.rs.md) | `StateMachineCore` and `StateMachineManager`: process an event against a trait's transitions. |
| [`lower/`](crates/eval/src/lower.rs.md) | Lowering an S-expression to `OirExpr`, shared by the compiler and the shells. |
| `proof/` | A small prover that checks obligations (decide, confirm, witness) over formulas. |
| `language/`, `util/` | Loading installed language data; canonical JSON and shared logging. |

### core-runtime: running a program

[`crates/runtime/src/lib.rs`](crates/runtime/src/lib.rs.md) says the `RuntimeKernel` owns the whole lifecycle so client and server crates stay thin.

| Folder | What it holds |
|---|---|
| [`kernel/`](crates/runtime/src/kernel.rs.md) | The kernel itself, about 100 files of `impl RuntimeKernel`: [registration](crates/runtime/src/kernel/registration.rs.md), [dispatch](crates/runtime/src/kernel/dispatch.rs.md), cascades, listeners, mounts, frames, ticks, guests, sessions. The largest folder (~47k lines). |
| [`effects/`](crates/runtime/src/effects.rs.md) | The effect executor, persistence and fetch handlers, frame deltas, live push, event responses. |
| [`embed/`](crates/runtime/src/embed.rs.md) | The client-role kernel every host drives, plus the embedded server and the wire codecs and TypeScript type export. |
| [`client/`](crates/runtime/src/client.rs.md) | The renderer-neutral client: transport, client kernel, the slots and entities every renderer draws from, the render probe. |
| `host/` | Native port implementations: file system, network, processes, GPU, key-value, credentials. |
| `drivers/` | The driver loop and a TLS stack (handshake, AEAD, key exchange). |
| `stores/` | Entity sources, row queries (compile, order, run, write), sidecar and vector stores. |
| `security/` | Credential store, OAuth, secret sources. |
| `verify/` | The render report the verifier reads. |

## Folder guides

The larger folders have their own index with the same layout as this page:

- [`crates/base/src/`](crates/base/src/index.md)
- [`crates/base/src/contract/`](crates/base/src/contract/index.md)
- [`crates/base/src/host/`](crates/base/src/host/index.md)
- [`crates/base/src/lang/`](crates/base/src/lang/index.md)
- [`crates/base/src/program/`](crates/base/src/program/index.md)
- [`crates/base/src/program/ir/`](crates/base/src/program/ir/index.md)
- [`crates/base/src/program/schema/`](crates/base/src/program/schema/index.md)
- [`crates/base/src/wire/`](crates/base/src/wire/index.md)
- [`crates/eval/src/`](crates/eval/src/index.md)
- [`crates/eval/src/evaluator/`](crates/eval/src/evaluator/index.md)
- [`crates/eval/src/evaluator/operators/`](crates/eval/src/evaluator/operators/index.md)
- [`crates/runtime/src/`](crates/runtime/src/index.md)
- [`crates/runtime/src/client/`](crates/runtime/src/client/index.md)
- [`crates/runtime/src/embed/`](crates/runtime/src/embed/index.md)
- [`crates/runtime/src/host/`](crates/runtime/src/host/index.md)
- [`crates/runtime/src/host/os_host/`](crates/runtime/src/host/os_host/index.md)
- [`crates/runtime/src/kernel/`](crates/runtime/src/kernel/index.md)
## Reading order

1. [`src/lib.rs`](src/lib.rs.md), to see the three layers and the facade.
2. [`crates/base/src/program/ir/mod.rs`](crates/base/src/program/ir/mod.rs.md), to learn what a program looks like to the kernel.
3. [`crates/eval/src/evaluator.rs`](crates/eval/src/evaluator.rs.md), then one operator family under `evaluator/operators/`, to see how a guard is computed.
4. [`crates/eval/src/state_machine.rs`](crates/eval/src/state_machine.rs.md), to see how one event moves one trait.
5. [`crates/runtime/src/kernel.rs`](crates/runtime/src/kernel.rs.md), then [`kernel/registration.rs`](crates/runtime/src/kernel/registration.rs.md) and [`kernel/dispatch.rs`](crates/runtime/src/kernel/dispatch.rs.md), to follow a program from load to its first transition.
6. [`crates/runtime/src/effects.rs`](crates/runtime/src/effects.rs.md), to see what happens after a transition fires.
7. [`crates/runtime/src/embed.rs`](crates/runtime/src/embed.rs.md), to see how a host drives the kernel.

## For contributors

**Ownership.** Core owns the language's meaning: IR and types, evaluator and operators, dispatch, the journal, the store seam, access policies, host ports, and the protocol state it already drives (the driver loop, TLS). Anything a `.lolo` program could express belongs in a std `.lolo` atom instead. A new port or operator needs an owner ruling.

**Hosts carry, they do not decide.** If you find a host evaluating an expression, filtering rows or picking a value the program did not declare, the logic belongs here. The reverse also holds: core never reaches into a specific host.

**One copy.** A second implementation of a kernel mechanism anywhere else is a defect. When a host behaves differently from the execution semantics (`docs/Almadar_Execution_Semantics.md`, the `EXEC-*` rules), the fix is a twin test on both hosts and a fix to the one that drifted.

**`no_std`.** Every layer must keep building with the `std` feature off. Use `std::` paths as usual; `core-std` maps them. Anything the platform must supply, such as a clock, entropy or locks, goes through the base crate's seam, not a direct call.

**Flat paths.** Add a module with a `#[path]` attribute at the crate root so its public path stays flat. Folders are for readers, not for the module tree.

**Tests.** `cargo test -p <crate>` from the `orbital-rust/` workspace, one crate per command, filtered to the affected tests while you iterate. New tests go in an existing target. The `benches/` folder holds parity fixtures and the native floor benchmark.
