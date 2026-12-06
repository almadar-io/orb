# crates/runtime/src

This is the whole source of `core-runtime`, the layer that runs a program. Its root file says the `RuntimeKernel` owns the whole runtime lifecycle: schema registration, trait resolution, event processing, effect execution, state rendering and listener wiring. That is why the client and server crates stay thin.

## Where it sits

`core-runtime` is the top layer behind the `orbital-core` facade. It builds on [`core-eval`](../../eval/src/index.md) for guards and state machines, and on [`core-base`](../../base/src/index.md) for types and wire shapes. Hosts and shells embed it. Folders are organisational only: each module is declared with `#[path]`, so public paths stay flat. Back to the [orbital-core overview](../../../index.md).

```mermaid
flowchart TD
  base[core-base]
  eval[core-eval]
  kernel[kernel]
  effects[effects]
  embed[embed]
  host[host]
  base --> kernel
  eval --> kernel
  kernel --> effects
  kernel --> embed
  kernel --> host
```

Arrows point from a thing to the things that use it. The [`client/`](client/index.md) folder wraps the kernel for renderers, and `drivers/`, `stores/`, `security/` and `verify/` support it.

## What it does, in plain terms

The [`kernel/`](kernel/index.md) registers a program, dispatches events and runs transitions. When a transition has effects, [`effects/`](effects.rs.md) executes them. When the kernel needs the outside world, it asks, and a host answers. The native answers live in [`host/`](host/index.md). Browsers and phones answer through the [`embed/`](embed/index.md) layer instead.

The kernel has two roles. A server-role kernel holds data and runs server effects. A client-role kernel runs locally and sends the work only a server can do as a leg, then folds the answer back.

## Key concepts

- **`RuntimeKernel`.** The object that owns a running program.
- **Environment.** Client or Server. It decides how effects are routed.
- **Ask and answer.** The kernel returns `IoRequest` values, and a host answers with `IoAnswer`.
- **`NativeHost`.** The one native host of a server-role kernel.
- **Entity source.** The seam through which the kernel reads and writes rows.
- **Row query.** The one Rust definition of predicates, orders and conditional writes, run in memory.
- **Sans-I/O driver.** A pure step machine, such as TLS, driven by one loop.
- **Secret source.** The seam through which the kernel receives a credential by name.

## How the code is organised

| Folder | What it holds |
|---|---|
| [`kernel/`](kernel/index.md) | The kernel: registration, dispatch, cascades, listeners, mounts, frames, ticks, guests, sessions. |
| [`effects.rs`](effects.rs.md) and `effects/` | The effect executor ([`executor.rs`](effects/executor.rs.md)), [`frame_delta.rs`](effects/frame_delta.rs.md), [`live_push.rs`](effects/live_push.rs.md) and [`response.rs`](effects/response.rs.md). |
| [`embed/`](embed/index.md) | The client-role kernel every host drives, plus the embedded server and wire codecs. |
| [`client/`](client/index.md) | The renderer-neutral client: bridge, client kernel, helpers, render probe. |
| [`host/`](host/index.md) | Native port implementations, including [`os_host/`](host/os_host/index.md). |
| `drivers/` | [`driver.rs`](drivers/driver.rs.md) is the one sans-I/O loop. [`tls/`](drivers/tls/mod.rs.md) is a TLS stack over RustCrypto primitives. |
| `stores/` | [`entity_access.rs`](stores/entity_access.rs.md), [`row_query/`](stores/row_query/mod.rs.md), [`store_driver.rs`](stores/store_driver.rs.md), [`sidecar_store.rs`](stores/sidecar_store.rs.md), [`vector_store.rs`](stores/vector_store.rs.md). |
| `security/` | [`secret_source.rs`](security/secret_source.rs.md), [`credentials.rs`](security/credentials.rs.md), [`credential_store/`](security/credential_store/mod.rs.md), [`lenient.rs`](security/lenient.rs.md). |
| `verify/` | [`render_report.rs`](verify/render_report.rs.md), the data shape of the render report `orb verify` reads. |

## Reading order

1. [`lib.rs`](lib.rs.md), for the module list and the lifecycle.
2. [`kernel/index.md`](kernel/index.md), then [`kernel.rs`](kernel.rs.md), for the kernel.
3. [`effects.rs`](effects.rs.md), then [`effects/executor.rs`](effects/executor.rs.md), for what runs after a transition.
4. [`stores/entity_access.rs`](stores/entity_access.rs.md), for row-level access.
5. [`host/native_host.rs`](host/native_host.rs.md), for a host that answers every ask.
6. [`embed/index.md`](embed/index.md), for how other hosts drive the kernel.

## For contributors

**The kernel decides, hosts carry.** [`stores/entity_access.rs`](stores/entity_access.rs.md) is the single owner of row-level access, and [`stores/row_query/mod.rs`](stores/row_query/mod.rs.md) is the one definition of the row-query contract. A host never filters rows, evaluates a policy or orders asks.

**Credentials go through the seam.** The kernel never reads environment variables or files for a secret. It asks a `SecretSource`. Rules over credential data live in the std-credential-admin program, not in [`security/credential_admin.rs`](security/credential_admin.rs.md).

**Keep `no_std` building.** The crate turns on `no_std` when the `std` feature is off. Files that need a native host or the filesystem are gated.

**Several files mirror TypeScript.** [`effects/response.rs`](effects/response.rs.md) and [`effects/live_push.rs`](effects/live_push.rs.md) mirror TypeScript runtime types field for field in camelCase. Change both sides together.

**Tests.** Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name. New tests go in an existing target.
