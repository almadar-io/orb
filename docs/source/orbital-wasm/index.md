# orbital-wasm

orbital-wasm puts the Orbital kernel in a browser tab or a Node process. It compiles the kernel to WebAssembly and gives JavaScript a small class to drive it. The `@almadar/kernel` npm package is what it builds.

## Where it sits

```mermaid
flowchart TD
  core[orbital-core]
  canvas[orbital-canvas]
  wasm[orbital-wasm]
  ts[orbital-shell-typescript]
  pages[browser and Node hosts]
  core --> wasm
  canvas --> wasm
  wasm --> ts
  ts --> pages
```

Arrows point from a crate to the crates that use it. orbital-wasm wraps the kernel's embedding from orbital-core and the browser canvases from orbital-canvas. The TypeScript shell's browser and Node hosts load the package it builds. It is the browser's counterpart of [orbital-ffi](../orbital-ffi/index.md), which does the same job for phones.

## What it does, in plain terms

JavaScript cannot call Rust directly, and the kernel's types do not exist in JavaScript. This crate sits in between. A page creates a `Kernel`, hands it a program, and sends events in as JSON. The kernel answers with JSON: what to render, which questions it has for the host (an HTTP request, a stored row, a secret), and what changed.

The crate makes no decisions about the program. Every choice belongs to the kernel. It only converts data at the boundary.

## Key concepts

- **Kernel and Server classes.** The two `wasm-bindgen` classes JavaScript sees: the client-role kernel and the embedded server.
- **KernelApi and ServerApi.** The same operations as plain Rust functions over JSON strings. The classes forward to them unchanged, so a native Rust test drives exactly the code a browser calls.
- **Stored server.** A server variant that answers its own row requests from a store the host supplies, so the host answers only HTTP, secrets, the clock and other outside asks.
- **Credential vault.** Wraps core's encrypted credential store for hosts whose storage is asynchronous.
- **GpuHost.** Answers the program's `gpu` asks on the page's WebGPU device, shared with the 3D canvas.
- **Full and client builds.** The `full` feature (default) adds the wire drivers for a server; the client build leaves them out to stay small.

## How the code is organised

Seven source files, about 3,800 lines.

```mermaid
flowchart LR
  js[JavaScript host]
  lib[lib.rs<br/>Kernel · Server]
  api[api.rs<br/>KernelApi · ServerApi]
  embed[orbital-core embed]
  js --> lib --> api --> embed
```

| File | What it holds |
|---|---|
| [`src/lib.rs`](src/lib.rs.md) | Crate root: the `Kernel` and `Server` classes that JavaScript sees. |
| [`src/api.rs`](src/api.rs.md) | The host-facing operations as plain functions over JSON strings. |
| [`src/stored.rs`](src/stored.rs.md) | The server that answers its own rows from a host-supplied store. |
| [`src/credentials.rs`](src/credentials.rs.md) | The credential vault for JavaScript hosts. |
| [`src/gpu.rs`](src/gpu.rs.md) | The `gpu` answerer over the page's WebGPU device. |
| [`src/scene_canvas.rs`](src/scene_canvas.rs.md), [`src/canvas3d.rs`](src/canvas3d.rs.md) | 2D and 3D canvases for a page, thin layers over orbital-canvas. |
| [`js/scripts/instance-factory.mjs`](js/scripts/instance-factory.mjs.md) | A build script for the npm package. |

The `js/` folder is the `@almadar/kernel` package; `scripts/build.sh` builds `pkg/` (full) and `pkg-client/` (client).

## Reading order

1. [`src/lib.rs`](src/lib.rs.md), to see what JavaScript can call.
2. [`src/api.rs`](src/api.rs.md), to see each operation and how thin it is.
3. [`src/stored.rs`](src/stored.rs.md), to see how the work is split between kernel and host on a server.
4. [`src/gpu.rs`](src/gpu.rs.md) and [`src/scene_canvas.rs`](src/scene_canvas.rs.md), for the drawing side.

## For contributors

**Marshal only.** If you find yourself writing an `if` about the program in this crate, the logic belongs in orbital-core's embed module. Every host (wasm, ffi, the Rust renderers) must behave the same, and they can only do that if the decision lives in one place.

**Keep the API layer testable.** New operations go in `api.rs` as plain functions first, then get a one-line forward in the class. Crate tests replay orbital-core's embed goldens, so a wire change shows up here.

**Two builds.** Check that a change compiles in both the full build and the client build (`--no-default-features`). The client build is what the served web client loads.
