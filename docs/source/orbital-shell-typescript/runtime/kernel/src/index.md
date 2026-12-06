# runtime/kernel/src

This folder is the source of `@almadar/shell-runtime`, the shared runtime of the TypeScript shell. It holds the `KernelEngine`, which wraps the Rust kernel compiled to WebAssembly, and everything a host needs around it: the client-side contract and state records, transports, schema loaders, credentials, service providers, persistence adapters and the event bus. The kernel decides every execution step. This code answers its I/O asks and applies its answers.

## Where it sits

```mermaid
flowchart LR
  effects[effects/ and service/]
  client[client/]
  kernel[kernel/]
  runtime[runtime/evaluation]
  index[index.ts]
  effects --> kernel
  client --> kernel
  kernel --> runtime
  client --> runtime
  effects --> runtime
  kernel --> index
```

Arrows point from a folder to the code that imports it, as seen in the sources. [`kernel/host.ts`](kernel/host.ts.md) imports the in-flight call registry, the on-device model helpers and the service provider types. [`kernel/frame-applier.ts`](kernel/frame-applier.ts.md) imports the local fold type from `client/`. The transports in `runtime/evaluation/` import the engine, the host ports and the default call service. [`index.ts`](index.ts.md) re-exports every group. The [Node host](../../../hosts/node/index.md) builds on this package, and the [crate index](../../../index.md) shows where it fits.

## What it does, in plain terms

A host starts a kernel through [`KernelEngine`](kernel/engine.ts.md). The engine sends events to the wasm kernel. When the kernel needs something from outside, it stops and asks. The host half ([`kernel/host.ts`](kernel/host.ts.md)) answers with rows from a persistence adapter, a service call, a secret, an on-device model or an os operation. The continuation of a stopped dispatch never leaves the wasm instance.

On the client side the kernel's answers are folded into view state. The [circuit store](client/circuit-store.ts.md) holds each trait's state and entity frame, the [state book](client/state-book.ts.md) records where each trait is, and [`local-fold.ts`](client/local-fold.ts.md) paints the result of a dispatch the in-process kernel already ran. [Transports](client/EventTransport.ts.md) carry events and pushes between a view and a kernel, in process, over HTTP or over a message channel. The [loaders](loader/schema-loader.ts.md) fetch the `.orb` of lazy pages when a route first needs them.

## Key concepts

- **KernelEngine.** The TypeScript wrapper around the wasm kernel. It builds, forks and resets engines and answers the kernel's asks ([`kernel/engine.ts`](kernel/engine.ts.md)).
- **Host ask.** A request the kernel makes when it stops. The host answers it with raw I/O and decides nothing.
- **Event transport.** The one owner of how a client sends events to an orbital and hears pushes back ([`client/EventTransport.ts`](client/EventTransport.ts.md)).
- **Residence.** Where a leg of a dispatch runs. A browser leg runs in process against the browser store and a server leg goes to the server (EXEC-DIST-6, in [`residence-transport.ts`](runtime/evaluation/residence-transport.ts.md)).
- **Held value.** A render value the kernel hands to the host only once, then refers to by id (EXEC-DIST-16, in [`held-values.ts`](kernel/held-values.ts.md)).
- **Credential vault.** The host-side handle on the kernel's encrypted credential store. The kernel encrypts. The host only lists and writes rows ([`credentials/vault.ts`](credentials/vault.ts.md)).
- **Lane.** The one-at-a-time ordering of dispatches. [`kernel/lane.ts`](kernel/lane.ts.md) defines the error for a lane held by a parked dispatch.
- **Schema loader.** The contract for loading `OrbitalSchema` files from a source ([`loader/schema-loader.ts`](loader/schema-loader.ts.md)).

## How the code is organised

| Path | What it holds |
|---|---|
| [`kernel/`](kernel/engine.ts.md) | [`engine.ts`](kernel/engine.ts.md), [`host.ts`](kernel/host.ts.md), [`wire.ts`](kernel/wire.ts.md) and [`decode.ts`](kernel/decode.ts.md) for the wasm boundary, [`frame-applier.ts`](kernel/frame-applier.ts.md), [`blobs.ts`](kernel/blobs.ts.md), os ports ([`os-port.ts`](kernel/os-port.ts.md), [`os-fetch-port.ts`](kernel/os-fetch-port.ts.md)), [`secret-ports.ts`](kernel/secret-ports.ts.md), [`program-effects.ts`](kernel/program-effects.ts.md). |
| [`client/`](client/client-kernel.ts.md) | The client kernel contract, [transports](client/EventTransport.ts.md), [channel transport](client/channel-transport.ts.md), [inbound webhooks](client/inbound-dispatch.ts.md), [declared inputs](client/declared-input-dispatch.ts.md), [awaiting skeletons](client/awaiting.ts.md), [render sigils](client/render-sigils.ts.md). |
| [`credentials/`](credentials/vault.ts.md) | [`vault.ts`](credentials/vault.ts.md), [`scope.ts`](credentials/scope.ts.md) (where a reference is resolved from), [`env-vars.ts`](credentials/env-vars.ts.md). |
| [`effects/`](effects/in-flight-calls.ts.md) | [Running call-service registry](effects/in-flight-calls.ts.md) and the [on-device model and embedder](effects/on-device-model.ts.md). |
| [`events/`](events/EventBus.ts.md) | The [EventBus](events/EventBus.ts.md) and the [emit stamp](events/emit-stamp.ts.md). |
| [`loader/`](loader/schema-loader.ts.md) | [`fetch-loader.ts`](loader/fetch-loader.ts.md), [`asked-loader.ts`](loader/asked-loader.ts.md), [`lazy-page.ts`](loader/lazy-page.ts.md). |
| [`persistence/`](persistence/native-memory.ts.md) | The adapter over the kernel's native memory store. |
| [`runtime/`](runtime/types.ts.md) | Unified runtime [types](runtime/types.ts.md), the [local store and residence transports](runtime/evaluation/residence-transport.ts.md), [routed persistence](runtime/evaluation/routed-persistence.ts.md), [declared collections](runtime/entities/declaredCollections.ts.md), [identity routing](runtime/events/identity/routing.ts.md). |
| [`service/`](service/service-provider.ts.md) | The [provider registry](service/service-provider.ts.md) and the [default call-service](service/default-call-service.ts.md). |
| [`index.ts`](index.ts.md) | The barrel that re-exports all of it. |

## Reading order

1. [`index.ts`](index.ts.md), to see the groups and what is public.
2. [`kernel/engine.ts`](kernel/engine.ts.md), to see how TypeScript drives the kernel.
3. [`kernel/host.ts`](kernel/host.ts.md), to see the asks the kernel makes and how each is answered.
4. [`client/client-kernel.ts`](client/client-kernel.ts.md), for the contract a view dispatches into.
5. [`client/local-fold.ts`](client/local-fold.ts.md) and [`kernel/frame-applier.ts`](kernel/frame-applier.ts.md), to see results reach the view.
6. [`runtime/evaluation/residence-transport.ts`](runtime/evaluation/residence-transport.ts.md), for how a leg is routed.
7. [`credentials/vault.ts`](credentials/vault.ts.md), for a worked example of the host-only-stores rule.

## For contributors

**The kernel decides, the host answers.** Header comments here say it again and again: the state book only stores states the kernel reports, the vault does no encryption, the os ports do raw I/O. Do not add logic that decides an execution step. A choice about a program belongs in orbital-core.

**Rules are cited in headers.** Many files name the execution rule they carry, such as EXEC-DIST-6, EXEC-DIST-16, EXEC-INBOUND-1 and EXEC-LOAD-2. Read the rule in the execution semantics before changing the file. A drift between this host and the Rust host is a defect in whichever one drifted.

**Boundary types are generated.** The wire types come from the core kernel-wire module, generated from the Rust embed wire, and [`kernel/decode.ts`](kernel/decode.ts.md) uses its generated decoders. Do not hand-write a second set.

**Browser-safe files stay browser-safe.** [`kernel/os-port.ts`](kernel/os-port.ts.md) is written with no Node built-ins so a browser bundle can import it. Node-only ports live in [`hosts/node`](../../../hosts/node/index.md).

**Tests.** Tests are in the package's `test` folder, including engine fork, blobs, held values, the native memory adapter, the os fetch port, the asked loader and a `real-kernel.ts` helper. Add a test there with the change.
