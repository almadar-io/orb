# crates/runtime/src/host/os_host

This folder is the native operating-system host. When the kernel issues an `IoRequest::Os` ask, every native host reaches this code through `answer_ports`. [`mod.rs`](mod.rs.md) routes the operation to its family module, and owns the handle tables. The families are files, network, processes, system information, GPU and foreign calls. Wasm hosts answer OS asks themselves, so this folder is native only.

## Where it sits

`os_host/` is a folder of [`host/`](../index.md), inside [`core-runtime`](../../index.md). It answers the `OsOp` values that `core-base` declares in `host/os.rs`, under the grants in `host/os_grants`. [`NativeHost`](../native_host.rs.md) owns its answerer. Deferred work runs on a worker pool, and finished work returns to the kernel through a completion sink.

```mermaid
flowchart TD
  base[core-base os and grants]
  mod[mod.rs router]
  families[fs · net · process · sys · gpu · ffi]
  workers[workers and stream_pump]
  completion[completion]
  base --> mod
  mod --> families
  families --> workers
  workers --> completion
```

Arrows point from a thing to the things that use it. See the [orbital-core overview](../../../../../index.md).

## What it does, in plain terms

An OS ask arrives as an operation and a slice of kernel values. [`args.rs`](args.rs.md) holds the readers every family shares to pull typed arguments out of it. [`mod.rs`](mod.rs.md) finds the family and calls its answer function, which returns `Option` so the next family can try an operation that is not its own. The grant tables are checked first. A handle slab shares one id counter, so an id names exactly one thing and `os/close` can tell a file descriptor from a socket.

An ask that outlives its dispatch is answered `ServiceDeferred` at once. It runs on a worker from [`workers.rs`](workers.rs.md), and when it ends, its outcome goes to the sink in [`completion.rs`](completion.rs.md) (EXEC-QUEUE-10). Long-lived streams share one pump, [`stream_pump.rs`](stream_pump.rs.md), and sockets share one poller, [`net_poll.rs`](net_poll.rs.md), so no stream or socket holds a thread of its own.

## Key concepts

- **Family.** A group of operations answered by one module: `fs`, `net`, `process`, `sys`, `gpu` and `ffi`.
- **Handle slab.** A table of open handles behind one shared id counter, starting at 3 because 0, 1 and 2 are the standard streams.
- **Deferred ask.** An ask answered later through a completion sink.
- **Workers.** A pool of threads for deferred asks (EXEC-CONC-3). A worker starts only when all are busy, and an idle one ends.
- **Stream pump.** The one pump that runs every keyed substrate stream (EXEC-QUEUE-13).
- **Socket poller.** The single unix poller that lets a keyed read wait without holding a thread.
- **Granted FFI.** `ffi/call` loads only a granted library and symbol and calls it through libffi (EXEC-METAL-2).
- **Granted GPU.** GPU asks go to the answerer the embedding host installed, or are answered unsupported.

## How the code is organised

| File or folder | What it holds |
|---|---|
| [`mod.rs`](mod.rs.md) | The router and the handle tables. |
| [`args.rs`](args.rs.md) | Shared argument readers and bytes encoding. |
| [`fs.rs`](fs.rs.md) and `fs/ops/` | Files, descriptors, directories, stat, watches. The work is in [`ops.rs`](fs/ops.rs.md) with [`files.rs`](fs/ops/files.rs.md), [`dirs.rs`](fs/ops/dirs.rs.md), [`paths.rs`](fs/ops/paths.rs.md), [`metadata.rs`](fs/ops/metadata.rs.md) and [`windows.rs`](fs/ops/windows.rs.md). |
| [`net.rs`](net.rs.md), [`net_poll.rs`](net_poll.rs.md) | TCP, UDP and DNS, and the socket poller. |
| [`process.rs`](process.rs.md) | Spawn, wait, kill, pids, environment, stdio and tty size. |
| [`sys.rs`](sys.rs.md) and `sys/` | Clock, users, system information, desktop actions: [`info.rs`](sys/info.rs.md), [`power.rs`](sys/power.rs.md), [`desktop.rs`](sys/desktop.rs.md), [`windows.rs`](sys/windows.rs.md). |
| [`gpu.rs`](gpu.rs.md), [`ffi.rs`](ffi.rs.md) | The GPU family and foreign calls. |
| [`workers.rs`](workers.rs.md), [`stream_pump.rs`](stream_pump.rs.md), [`completion.rs`](completion.rs.md) | Deferred work, streams and completion. |
| Tests | [`fs/tests.rs`](fs/tests.rs.md), [`fs/tests_windows.rs`](fs/tests_windows.rs.md), [`net/tests.rs`](net/tests.rs.md), [`process/tests.rs`](process/tests.rs.md), [`sys/tests.rs`](sys/tests.rs.md) |

## Reading order

1. [`mod.rs`](mod.rs.md), for the router and the handle slab.
2. [`args.rs`](args.rs.md), for how arguments are read.
3. [`fs.rs`](fs.rs.md), then [`fs/ops.rs`](fs/ops.rs.md), for the biggest family and how grants apply.
4. [`completion.rs`](completion.rs.md) and [`workers.rs`](workers.rs.md), for deferred asks.
5. [`stream_pump.rs`](stream_pump.rs.md), for streams.
6. [`ffi.rs`](ffi.rs.md), for a granted foreign call.

## For contributors

**Grants first.** Every family checks the program's declared grants. For the files, the check runs again after real paths and symlinks are resolved. The grant rules live in `core-base`, so do not copy them here.

**One thread story.** Deferred asks run on [`workers.rs`](workers.rs.md), streams on the one pump, and sockets on the one poller. Do not start a thread for a single ask or stream.

**One family module per family.** A new operation belongs to its family module, and each exposes one answer function. The set of operations is closed in `core-base`, and a new port needs an owner ruling.

**Platform split.** Files and tests are split by platform, for example [`fs/tests.rs`](fs/tests.rs.md) for unix and [`fs/tests_windows.rs`](fs/tests_windows.rs.md) for Windows. [`net_poll.rs`](net_poll.rs.md) is unix only. Keep both platforms in step.

**Tests.** Run `cargo test -p orbital-core-runtime` from `orbital-rust/`, filtered by name.
