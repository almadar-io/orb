# crates/runtime/src/host

This folder holds the native implementations of the host ports. A host answers the asks a kernel raises with raw input and output: rows, files, sockets, processes, credentials, the clock and random bytes. [`native_host.rs`](native_host.rs.md) bundles the answerers into one host for a server-role kernel.

## Where it sits

`host/` is a folder of [`core-runtime`](../index.md). It answers the asks the [`kernel/`](../kernel/index.md) raises through its `IoPort`, using the ask types that `core-base` declares in `host/` and `wire/`, and the grants checked by `core-base`. It uses `stores/` for rows and `security/` for credentials. Wasm hosts answer some asks themselves, so this code is native only.

```mermaid
flowchart TD
  base[core-base host ports]
  kernel[kernel]
  native[native_host]
  os[os_host]
  kv[kv_host]
  cred[credential_transport]
  base --> native
  kernel --> native
  native --> os
  native --> kv
  native --> cred
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../index.md) and the [`os_host/`](os_host/index.md) index.

## What it does, in plain terms

When the kernel asks, [`NativeHost`](native_host.rs.md) routes the ask. Rows come from the entity source. Operating-system asks go to [`os_host/`](os_host/index.md) under the program's declared grants. Credentials come from the secret source. Random bytes and the clock come from the operating system. The host owns existing answerers, so one answerer can be shared across threads and rebuilt when a program registers.

The kv family of asks (`kv/get`, `kv/put`, `kv/delete`, `kv/scan`, `kv/batch`) is answered by [`kv_host.rs`](kv_host.rs.md). The credential store's OAuth token exchange is carried by [`credential_transport.rs`](credential_transport.rs.md), which makes one form POST to an https endpoint over the kernel's TLS stream. [`agent_ports.rs`](agent_ports.rs.md) is the host half of `program/dispatch`. After a program registers, [`memory_release.rs`](memory_release.rs.md) returns freed heap pages to the operating system.

## Key concepts

- **`NativeHost`.** The one native host of a server-role kernel.
- **`answer_ports`.** The entry through which native hosts reach the OS answerer for an `IoRequest::Os` ask.
- **`CredentialTransport`.** The trait the credential store uses to reach an OAuth token endpoint.
- **kv family.** The key-value asks. The host owns the namespaces and the kernel names only the store.
- **Agent dispatch.** The host performs a dispatch as the dispatch's viewer and turns the `EventResponse` into an answer (EXEC-AGENT-1).
- **Memory release.** Returning temporary heap pages after a program is built.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`native_host.rs`](native_host.rs.md) | The one native host and the answerers it owns. |
| [`os_host/`](os_host/index.md) | The native OS answerer, split by family. |
| [`kv_host.rs`](kv_host.rs.md) | The kv family answerer. |
| [`credential_transport.rs`](credential_transport.rs.md) | The OAuth token POST. |
| [`agent_ports.rs`](agent_ports.rs.md) | The host half of agent dispatch. |
| [`memory_release.rs`](memory_release.rs.md) | Page release after registration. |

## Reading order

1. [`native_host.rs`](native_host.rs.md), for how asks are routed.
2. [`os_host/index.md`](os_host/index.md), for the operating-system families.
3. [`kv_host.rs`](kv_host.rs.md), a small family answerer.
4. [`credential_transport.rs`](credential_transport.rs.md), for a host-side network call.
5. [`agent_ports.rs`](agent_ports.rs.md), for the viewer dispatch.

## For contributors

**Answer, do not decide.** A host answers with raw I/O. It does not evaluate expressions or policies, filter or order rows, or retry asks. The meaning of a program lives in the kernel. Grant checks come from `core-base`, and the native answerer re-checks them after it resolves real paths.

**Wasm answers some asks itself.** The OS host is native only. Do not add a wasm path here.

**New families need a ruling.** The set of OS operations is closed in `core-base`. A new port or operator needs an owner ruling.

**Tests.** Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name. Tests for the OS families live under [`os_host/`](os_host/index.md).
