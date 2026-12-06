# crates/base/src

This is the whole source of `core-base`, the lowest layer of orbital-core. It holds the shapes everything else is built from: what a program is, the values it computes, the messages a host and the kernel exchange, and the contracts both sides honour. It has no logic that runs a program. Running lives in the layers above.

## Where it sits

`core-base` sits under `core-eval` and `core-runtime`, and the `orbital-core` facade re-exports it. Its folders are organisational only: [`lib.rs`](lib.rs.md) declares every module with a `#[path]` attribute, so public paths stay flat (`orbital_core_base::value`).

```mermaid
flowchart TD
  base[core-base src]
  eval[core-eval]
  runtime[core-runtime]
  facade[orbital-core facade]
  lolo[orbital-lolo]
  compiler[orbital-compiler]
  base --> eval --> runtime --> facade
  base --> lolo
  base --> compiler
```

Arrows point from a crate to the crates that use it. The sibling crates `orbital-lolo` and `orbital-compiler` read core's types and share checks that live here. Back to the [orbital-core overview](../../../index.md).

## What it does, in plain terms

A program arrives as JSON (the `.orb` IR) or as an S-expression. `core-base` gives that text its types: the schema types, the value type every operator returns, and the IR the code generators read. It then defines the edges of the kernel. `wire/` holds the messages that cross to a host, `host/` holds the asks a host must answer, and `contract/` holds rules that both the validator and the running kernel must agree on.

It also reads language data. The operator table, the patterns, the themes and the behavior packages are not compiled in. The `lang/` folder finds them in installed packages.

## Key concepts

- **Flat modules.** Every module sits at the crate root through `#[path]`. Folders are for readers only.
- **`no_std`.** The crate builds without the standard library for bare-metal hosts. Items that need files or threads are gated by the `std` feature.
- **Value.** The runtime result of evaluating an S-expression, defined in `program/value.rs`.
- **IR (OIR).** The language-agnostic intermediate representation that backends read, under `program/ir`.
- **Wire type.** A serde type that crosses the host boundary, such as an envelope, a host ask or a client effect.
- **Contract.** A shared rule the kernel enforces and hosts honour, such as the effect row, the emit contract or the listen-match rule.
- **Language data.** Operators, patterns, services and themes read from installed packages by `lang/`.
- **Secret.** A wrapper in `security/` for a value that never prints.

## How the code is organised

| Folder or file | What it holds |
|---|---|
| [`lib.rs`](lib.rs.md) | The root. Declares every module with `#[path]` and groups them by comment. |
| [`program/`](program/index.md) | Values, the IR, schema types, signatures and type compatibility. |
| [`wire/`](wire/index.md) | Host-facing message types and codecs. |
| [`lang/`](lang/index.md) | Readers of installed language data, themes, i18n and behavior packages. |
| [`contract/`](contract/index.md) | Shared kernel contracts: events, expects, policies, identity. |
| [`host/`](host/index.md) | Port declarations: OS, GPU, cost, agent ports, grants. |
| `backend/` | The shell and code-generation contracts: [`shell.rs`](backend/shell.rs.md), [`shell_protocol.rs`](backend/shell_protocol.rs.md), [`generate.rs`](backend/generate.rs.md), [`project.rs`](backend/project.rs.md). |
| `security/` | [`secret.rs`](security/secret.rs.md), [`secrets.rs`](security/secrets.rs.md), [`credential_grant.rs`](security/credential_grant.rs.md), [`jwt_alg.rs`](security/jwt_alg.rs.md). |
| `util/` | Plumbing with no domain vocabulary: [`sync.rs`](util/sync.rs.md), [`time_util.rs`](util/time_util.rs.md), [`error.rs`](util/error.rs.md), [`logging.rs`](util/logging.rs.md), [`collections.rs`](util/collections.rs.md), [`cron.rs`](util/cron.rs.md) and more. |
| [`read_set.rs`](read_set.rs.md) | Tracks which files a piece of work read, so a cached result is reused only while none changed. |

## Reading order

1. [`lib.rs`](lib.rs.md), to see every module group in one place.
2. [`program/index.md`](program/index.md), then [`program/value.rs`](program/value.rs.md), to learn the value type.
3. [`program/ir/index.md`](program/ir/index.md), to see the IR a backend reads.
4. [`wire/index.md`](wire/index.md), to see what crosses to a host.
5. [`contract/index.md`](contract/index.md), for the rules the validator and kernel share.
6. [`lang/index.md`](lang/index.md), to see how language data is loaded.

## For contributors

**Add a module with a path attribute.** Declare it in `lib.rs` with `#[path]` and `pub mod`, so its public path stays flat. Do not add a nested module tree.

**Keep `no_std` building.** Reach clocks, locks and entropy through `util/time_util.rs` and `util/sync.rs`, not directly. Gate file or thread use with the `std` feature.

**Put shared checks here.** `orbital-lolo` and `orbital-compiler` are siblings, so a check both need belongs in core, usually in `contract/` or `program/`. Several files mirror a TypeScript file in `@almadar/core`. When you change one side, change the other and keep the shared parity fixtures green.

**Generated TypeScript.** Types that derive `ts_rs` are exported under the `ts-export` feature. Types that cannot derive it are written by hand in [`wire/wire_ts_export.rs`](wire/wire_ts_export.rs.md).

**Tests.** Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered to the affected tests. Test files sit beside the code in `tests.rs` modules.
