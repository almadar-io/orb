# crates/base/src/host

This folder declares the ports a host must answer. It holds the closed list of operating-system operations, the grants that decide which of them a program may use, the GPU seam, the cost meter and the agent-port operators. It declares what is asked and how a refusal looks. It does not answer anything itself.

## Where it sits

`host/` is a folder of [`core-base`](../index.md). It uses the value and schema types from `program/` and the operator table read through `lang/`. The kernel in `core-runtime` asks through these types, and the native host in `core-runtime/src/host` answers them. The validator reads the same grant rules statically.

```mermaid
flowchart TD
  program[program]
  lang[lang]
  host[host]
  runtime[core-runtime kernel]
  native[core-runtime host]
  program --> host
  lang --> host
  host --> runtime
  host --> native
```

Arrows point from a folder to the code that uses it. See the [orbital-core overview](../../../../index.md).

## What it does, in plain terms

When a program does something that touches the machine, such as reading a file, opening a socket or creating a GPU buffer, the kernel turns the call into an `OsOp`. A host answers it with raw input and output.

Before an ask reaches a host, the program's grants must allow it. Grants are closed by default, so a program may do only what it declares. [`os_grants/`](os_grants/mod.rs.md) matches an operation against the grants with pure functions, and the same rules run in the static check `program/os-grants`, so a missing grant shows up before the program runs. The native answerer checks again after it resolves real paths.

The other files declare smaller seams: a cost meter for step costs, the GPU ask surface and its WGSL check, and the operators an LLM tool loop is written with.

## Key concepts

- **`OsOp`.** The closed set of operations a host can be asked to perform, with `OsError` as the answer when it fails.
- **`OsFamily`.** Ten groups of operations: Fs, Process, Net, Sys, Kv, Dev, Mem, Kernel, Ffi and Gpu.
- **Grant.** A declared permission, closed by default, such as an `FsGrant` or a `NetGrant`.
- **Anchored entry.** A grant written against a place the host decides, such as the home directory.
- **`CostMeter`.** The trait a host implements to give the kernel its clock and allocation counts.
- **WGSL check.** Static validation of shader source with naga, returning the bindings a module declares.
- **Draw-host and drawable.** Flags on render patterns read from the installed pattern registry.
- **Agent ports.** Eight operators that let an LLM tool loop reflect on inputs, dispatch one and read a named entity.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`os.rs`](os.rs.md) | `OsOp`, `OsError`, `OsFamily` and how an os call site is read. |
| [`os_grants/mod.rs`](os_grants/mod.rs.md) | The grant types and kind enums. |
| [`os_grants/table.rs`](os_grants/table.rs.md) | The grants a kernel keeps per orbital. |
| [`os_grants/matching.rs`](os_grants/matching.rs.md) | Path, glob and target matching: what a grant set allows. |
| [`os_grants/requirements.rs`](os_grants/requirements.rs.md) | What an os call needs from its literal arguments. |
| [`os_grants/static_check.rs`](os_grants/static_check.rs.md) | The `program/os-grants` check over a lowered program. |
| [`os_grants/anchors.rs`](os_grants/anchors.rs.md), [`entries.rs`](os_grants/entries.rs.md) | Anchored entries and listing a grant set as atoms. |
| [`os_grants/ffi.rs`](os_grants/ffi.rs.md), [`gpu.rs`](os_grants/gpu.rs.md), [`gpu_bindings.rs`](os_grants/gpu_bindings.rs.md) | The ffi and gpu grants and the bind-group check. |
| [`gpu.rs`](gpu.rs.md), [`gpu_wgsl.rs`](gpu_wgsl.rs.md) | The GPU ask seam and the WGSL check. |
| [`cost.rs`](cost.rs.md) | The cost meter port. |
| [`agent_ports.rs`](agent_ports.rs.md) | The pure half of the agent-port operators. |
| [`drawable.rs`](drawable.rs.md) | Draw-host and drawable questions about patterns. |

## Reading order

1. [`os.rs`](os.rs.md), to see the closed set of operations.
2. [`os_grants/mod.rs`](os_grants/mod.rs.md), for the grant shapes.
3. [`os_grants/requirements.rs`](os_grants/requirements.rs.md), then [`matching.rs`](os_grants/matching.rs.md), for how a call is checked.
4. [`os_grants/static_check.rs`](os_grants/static_check.rs.md), for the check run before a program starts.
5. [`gpu.rs`](gpu.rs.md) and [`gpu_wgsl.rs`](gpu_wgsl.rs.md), for the GPU seam.
6. [`cost.rs`](cost.rs.md), for a small trait a host implements.

## For contributors

**A new operation is an owner call.** `OsOp` is a closed set, and a new port or operator needs an owner ruling. Each operation maps to exactly one family in `family_of`.

**Grants are data.** What an operation needs comes from the installed operator table through `os_grant_needs`. Add a need there, not as a name list in this folder.

**Hosts do not decide.** The native answerer re-checks grants after resolving paths, but the rules live here, as pure total functions. Keep them free of side effects so the validator and the host agree.

**Optional features.** `gpu_wgsl.rs` is built only with the `wgsl` feature, and the TypeScript export of grant types only under `ts-export`.

**Tests.** [`os_grants/tests.rs`](os_grants/tests.rs.md) covers the grants. Run `cargo test -p orbital-core-base` from `orbital-rust/`, filtered by name.
